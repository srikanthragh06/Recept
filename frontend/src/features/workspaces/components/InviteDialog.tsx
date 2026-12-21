import * as Dialog from "@radix-ui/react-dialog";
import type { WorkspaceRole } from "@recept/shared";
import { useState, type FormEvent } from "react";
import { useCreateInvite } from "../hooks/useCreateInvite";

type InviteDialogProps = {
    slug: string;
    workspaceName: string;
    onClose: () => void;
};

const roleChoices = [
    { role: "member", name: "Member", description: "Answers conversations and watches the agents." },
    { role: "admin", name: "Admin", description: "Also sets up agents and channels, and manages people." },
];

const titleClass = "font-heading text-[28px] leading-8 font-bold tracking-[-0.5px]";
const buttonClass =
    "h-12 rounded-lg border border-ink px-6 text-base font-semibold focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-focus";

// first a form for the invite, then the link to copy
export default function InviteDialog({ slug, workspaceName, onClose }: InviteDialogProps) {
    const {
        mutate: createInvite,
        data: createdInvite,
        variables: sentInvite,
        isPending: isCreating,
        isError: hasCreateFailed,
    } = useCreateInvite(slug);
    const [hasCopied, setHasCopied] = useState(false);

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        // read what was typed and picked
        const formData = new FormData(event.currentTarget);
        const inviteLabel = String(formData.get("label")).trim();

        // ask for a link
        createInvite({
            role: formData.get("role") as WorkspaceRole,
            // the server wants no label at all rather than an empty one
            label: inviteLabel || undefined,
        });
    }

    // the link is the site's own address followed by the token
    const inviteLink = createdInvite ? `${window.location.origin}/invite/${createdInvite.token}` : "";

    // copy the whole link, and show that it worked
    async function copyLink() {
        await navigator.clipboard.writeText(inviteLink);
        setHasCopied(true);
    }

    return (
        // Radix closes it on Escape or a click outside
        <Dialog.Root open onOpenChange={onClose}>
            <Dialog.Portal>
                <Dialog.Overlay className="fixed inset-0 bg-black/50" />
                <Dialog.Content
                    aria-describedby={undefined}
                    className="fixed top-1/2 left-1/2 max-h-[calc(100dvh-2.5rem)] w-[calc(100%-2.5rem)] max-w-110 -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-xl bg-white p-6 sm:p-8 font-body text-ink"
                >
                    {createdInvite ? (
                        <>
                            <Dialog.Title className={titleClass}>Send this link</Dialog.Title>
                            <p className="mt-5 text-[17px] leading-[27px] text-secondary">
                                It lets one person join as {sentInvite?.role === "admin" ? "an Admin" : "a Member"}, and
                                expires in 7 days.
                            </p>
                            {/* a long link is cut off; "Copy link" copies all of it */}
                            <p className="mt-5 truncate rounded-lg bg-hover px-4 py-3 text-[15px] leading-[22px]">
                                {inviteLink.replace(/^https?:\/\//, "")}
                            </p>
                            <p className="mt-5 text-[15px] leading-[26px] text-secondary">
                                Copy it now. You won't be able to see it again after closing this.
                            </p>
                            <div className="mt-6 flex flex-wrap justify-end gap-3">
                                <Dialog.Close className={buttonClass}>Done</Dialog.Close>
                                <button type="button" onClick={copyLink} className={`${buttonClass} bg-ink text-white`}>
                                    {hasCopied ? "Copied" : "Copy link"}
                                </button>
                            </div>
                        </>
                    ) : (
                        <form onSubmit={handleSubmit}>
                            <Dialog.Title className={titleClass}>Invite to {workspaceName}</Dialog.Title>

                            <label htmlFor="invite-label" className="mt-5 block text-[15px] font-semibold">
                                Who is this for? (optional)
                            </label>
                            <input
                                id="invite-label"
                                name="label"
                                maxLength={100}
                                placeholder="Front desk, evening shift"
                                className="mt-1.5 h-12 w-full rounded-lg border border-dashed-on-dark px-3.5 text-base focus:border-ink focus:outline-1 focus:outline-ink"
                            />

                            <fieldset className="mt-5 flex flex-col gap-2.5">
                                <legend className="sr-only">Role</legend>
                                {roleChoices.map((choice) => {
                                    return (
                                        <label
                                            key={choice.role}
                                            className="flex cursor-pointer items-center gap-3 rounded-lg border border-border px-4 py-3.5 has-checked:border-ink"
                                        >
                                            <input
                                                type="radio"
                                                name="role"
                                                value={choice.role}
                                                defaultChecked={choice.role === "member"}
                                                className="size-3.5 shrink-0 accent-ink"
                                            />
                                            <span>
                                                <span className="block text-base leading-5 font-semibold">{choice.name}</span>
                                                <span className="block text-sm leading-[17px] text-secondary">
                                                    {choice.description}
                                                </span>
                                            </span>
                                        </label>
                                    );
                                })}
                            </fieldset>

                            {hasCreateFailed && (
                                <p role="alert" className="mt-3 text-[15px] text-error">
                                    Couldn't create the link. Try again.
                                </p>
                            )}

                            <div className="mt-6 flex flex-wrap justify-end gap-3">
                                <Dialog.Close className={buttonClass}>Cancel</Dialog.Close>
                                <button type="submit" disabled={isCreating} className={`${buttonClass} bg-ink text-white`}>
                                    Create invite link
                                </button>
                            </div>
                        </form>
                    )}
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    );
}
