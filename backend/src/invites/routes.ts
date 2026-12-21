import {
    inviteInputSchema,
    type CreatedInvite,
    type Invite,
    type InvitePreview,
} from "@recept/shared";
import { Hono } from "hono";
import { z } from "zod";
import { requireAuth } from "../auth/middleware.ts";
import { db } from "../db/index.ts";
import { validateJson } from "../lib/validate.ts";
import { lockWorkspaceAndGetRole } from "../workspaces/lock.ts";
import { requireRole } from "../workspaces/middleware.ts";
import { wasRemovedAfterInvite } from "./revoke.ts";
import { createInviteToken, hashInviteToken, INVITE_SECONDS } from "./token.ts";

const INVALID_INVITE = { message: "This invite link is not valid" };

// mounted at /invites
export const inviteRouter = new Hono();

// the invites that can still be used, newest first
inviteRouter.get(
    "/workspaces/:slug",
    requireAuth,
    requireRole("admin"),
    async (c) => {
        // find the pending invites
        // select id, label, role, expires_at as expiresAt
        // from invites
        // where workspace_id = ? and used_at is null and revoked_at is null and expires_at > ?
        // order by created_at desc
        const pendingInvites = await db
            .selectFrom("invites")
            .select(["id", "label", "role", "expires_at as expiresAt"])
            .where("workspace_id", "=", c.get("membership").workspaceId)
            .where("used_at", "is", null)
            .where("revoked_at", "is", null)
            .where("expires_at", ">", new Date())
            .orderBy("created_at", "desc")
            .execute();

        // dates travel as text
        return c.json<Invite[]>(
            pendingInvites.map((pendingInvite) => {
                return { ...pendingInvite, expiresAt: pendingInvite.expiresAt.toISOString() };
            }),
        );
    },
);

// creates a single-use invite link
inviteRouter.post(
    "/workspaces/:slug",
    requireAuth,
    requireRole("admin"),
    validateJson(inviteInputSchema),
    async (c) => {
        const { role, label } = c.req.valid("json");
        const { workspaceId } = c.get("membership");
        const callerId = c.get("user").id;

        // make the secret part of the link
        const inviteToken = createInviteToken();

        // check the caller and save the invite together
        const outcome = await db.transaction().execute(async (trx) => {
            // the caller must still be an admin, or the link would outlive their removal
            const callerRole = await lockWorkspaceAndGetRole(
                trx,
                workspaceId,
                callerId,
            );
            if (callerRole !== "admin") {
                return "forbidden";
            }

            // save the hash of the token, not the token
            // insert into invites (workspace_id, role, label, token_hash, created_by, expires_at)
            // values (?, ?, ?, ?, ?, ?)
            await trx
                .insertInto("invites")
                .values({
                    workspace_id: workspaceId,
                    role,
                    label: label ?? null,
                    token_hash: hashInviteToken(inviteToken),
                    created_by: callerId,
                    expires_at: new Date(Date.now() + INVITE_SECONDS * 1000),
                })
                .execute();
            return "done";
        });

        // send the token, or say why not
        if (outcome === "forbidden") {
            return c.json({ message: "You don't have access to do this" }, 403);
        }
        return c.json<CreatedInvite>({ token: inviteToken }, 201);
    },
);

// revokes a pending invite
inviteRouter.delete(
    "/workspaces/:slug/:inviteId",
    requireAuth,
    requireRole("admin"),
    async (c) => {
        const inviteId = c.req.param("inviteId");

        // anything that isn't an id matches nothing
        if (!z.uuid().safeParse(inviteId).success) {
            return c.json({ message: "Invite not found" }, 404);
        }

        // mark it revoked, only if it is pending and belongs to this workspace
        // update invites set revoked_at = ?
        // where id = ? and workspace_id = ? and used_at is null and revoked_at is null and expires_at > ?
        // returning id
        const revokedInvite = await db
            .updateTable("invites")
            .set({ revoked_at: new Date() })
            .where("id", "=", inviteId)
            .where("workspace_id", "=", c.get("membership").workspaceId)
            .where("used_at", "is", null)
            .where("revoked_at", "is", null)
            .where("expires_at", ">", new Date())
            .returning("id")
            .executeTakeFirst();

        if (!revokedInvite) {
            return c.json({ message: "Invite not found" }, 404);
        }
        return c.body(null, 204);
    },
);

// what a link leads to, shown before joining
inviteRouter.get("/:token", requireAuth, async (c) => {
    // the database knows the link only by its hash
    const tokenHash = hashInviteToken(c.req.param("token"));
    const userId = c.get("user").id;

    // find the invite, its workspace, who sent it, and whether the user is already a member
    // select invites.role, invites.used_at as usedAt, invites.revoked_at as revokedAt,
    //        invites.expires_at as expiresAt, workspaces.name as workspaceName, workspaces.slug,
    //        users.name as inviterName, users.email as inviterEmail, memberships.user_id as joinedUserId
    // from invites
    // inner join workspaces on workspaces.id = invites.workspace_id
    // inner join users on users.id = invites.created_by
    // left join memberships on memberships.workspace_id = invites.workspace_id
    //     and memberships.user_id = ? and memberships.removed_at is null
    // where invites.token_hash = ?
    const linkedInvite = await db
        .selectFrom("invites")
        .innerJoin("workspaces", "workspaces.id", "invites.workspace_id")
        .innerJoin("users", "users.id", "invites.created_by")
        .leftJoin("memberships", (join) =>
            join
                .onRef("memberships.workspace_id", "=", "invites.workspace_id")
                .on("memberships.user_id", "=", userId)
                .on("memberships.removed_at", "is", null),
        )
        .select([
            "invites.role",
            "invites.used_at as usedAt",
            "invites.revoked_at as revokedAt",
            "invites.expires_at as expiresAt",
            "workspaces.name as workspaceName",
            "workspaces.slug",
            "users.name as inviterName",
            "users.email as inviterEmail",
            "memberships.user_id as joinedUserId",
        ])
        .where("invites.token_hash", "=", tokenHash)
        .executeTakeFirst();

    // no invite has this token
    if (!linkedInvite) {
        return c.json(INVALID_INVITE, 404);
    }

    // already in, so the link just leads to the workspace
    if (linkedInvite.joinedUserId) {
        return c.json<InvitePreview>({ joined: true, slug: linkedInvite.slug });
    }

    // used, revoked and expired links look the same as unknown ones
    if (linkedInvite.usedAt || linkedInvite.revokedAt || linkedInvite.expiresAt <= new Date()) {
        return c.json(INVALID_INVITE, 404);
    }

    // so does a link from before they were removed
    if (await wasRemovedAfterInvite(db, tokenHash, userId)) {
        return c.json(INVALID_INVITE, 404);
    }

    // show what they would be joining
    return c.json<InvitePreview>({
        joined: false,
        workspaceName: linkedInvite.workspaceName,
        inviterName: linkedInvite.inviterName ?? linkedInvite.inviterEmail,
        role: linkedInvite.role,
    });
});

// joins the workspace with the invite's role
inviteRouter.post("/:token/accept", requireAuth, async (c) => {
    // the database knows the link only by its hash
    const tokenHash = hashInviteToken(c.req.param("token"));
    const userId = c.get("user").id;

    // use the invite and add the member together, or neither
    const joinedSlug = await db.transaction().execute(async (trx) => {
        // find which workspace the link is for
        // select workspaces.id, workspaces.slug
        // from invites
        // inner join workspaces on workspaces.id = invites.workspace_id
        // where invites.token_hash = ?
        const invitedWorkspace = await trx
            .selectFrom("invites")
            .innerJoin("workspaces", "workspaces.id", "invites.workspace_id")
            .select(["workspaces.id", "workspaces.slug"])
            .where("invites.token_hash", "=", tokenHash)
            .executeTakeFirst();
        if (!invitedWorkspace) {
            return undefined;
        }

        // already in, so leave the invite unused
        const currentRole = await lockWorkspaceAndGetRole(
            trx,
            invitedWorkspace.id,
            userId,
        );
        if (currentRole) {
            return invitedWorkspace.slug;
        }

        // removed since the link was made, so it doesn't let them back in
        if (await wasRemovedAfterInvite(trx, tokenHash, userId)) {
            return undefined;
        }

        // use up the invite; only one request can win this
        // update invites set used_at = ?
        // where token_hash = ? and used_at is null and revoked_at is null and expires_at > ?
        // returning role
        const usedInvite = await trx
            .updateTable("invites")
            .set({ used_at: new Date() })
            .where("token_hash", "=", tokenHash)
            .where("used_at", "is", null)
            .where("revoked_at", "is", null)
            .where("expires_at", ">", new Date())
            .returning("role")
            .executeTakeFirst();
        if (!usedInvite) {
            return undefined;
        }

        // add them, or bring back the row of someone who was removed
        // insert into memberships (workspace_id, user_id, role)
        // values (?, ?, ?)
        // on conflict (workspace_id, user_id) do update set role = ?, removed_at = null
        await trx
            .insertInto("memberships")
            .values({
                workspace_id: invitedWorkspace.id,
                user_id: userId,
                role: usedInvite.role,
            })
            .onConflict((conflict) =>
                conflict
                    .columns(["workspace_id", "user_id"])
                    .doUpdateSet({ role: usedInvite.role, removed_at: null }),
            )
            .execute();
        return invitedWorkspace.slug;
    });

    // nothing to join with this link
    if (!joinedSlug) {
        return c.json(INVALID_INVITE, 404);
    }
    return c.json({ slug: joinedSlug });
});
