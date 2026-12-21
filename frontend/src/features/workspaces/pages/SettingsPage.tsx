import type { FormEvent } from "react";
import { Navigate, useParams } from "react-router";
import { useRenameWorkspace } from "../hooks/useRenameWorkspace";
import { useWorkspaces } from "../hooks/useWorkspaces";

export default function SettingsPage() {
    const { slug = "" } = useParams();
    const { data: workspaces } = useWorkspaces();
    const { mutate: renameWorkspace, isPending: isSaving, isError: hasSaveFailed } = useRenameWorkspace(slug);

    // WorkspaceLayout has already made sure this workspace is yours
    const workspace = workspaces?.find((candidate) => candidate.slug === slug);
    if (!workspace) {
        return null;
    }
    // only admins can be here
    if (workspace.role !== "admin") {
        return <Navigate to={`/w/${slug}`} replace />;
    }

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        // save the name typed in the form
        const name = String(new FormData(event.currentTarget).get("name"));
        renameWorkspace({ name });
    }

    return (
        <main className="flex-1 px-5 py-8 font-body text-ink md:px-16 md:pt-15 md:pb-14">
            <div className="max-w-[520px]">
                <h1 className="border-b border-border pb-5 font-heading text-[32px] leading-none font-bold tracking-[-1px] md:pb-9 md:text-[40px]">
                    Settings
                </h1>

                {/* the key gives each workspace its own starting name */}
                <form key={workspace.slug} onSubmit={handleSubmit} className="mt-8">
                    <label htmlFor="workspace-name" className="block text-[15px] font-semibold">
                        Workspace name
                    </label>
                    <input
                        id="workspace-name"
                        name="name"
                        type="text"
                        defaultValue={workspace.name}
                        maxLength={100}
                        // the browser asks for a name if it is empty or only spaces
                        required
                        pattern=".*\S.*"
                        title="Enter a workspace name"
                        className="mt-0.5 h-12 w-full rounded-lg border border-dashed-on-dark px-3.5 text-base focus:border-ink focus:outline-1 focus:outline-ink"
                    />
                    <p className="mt-5 text-[15px] text-secondary">
                        Everyone in the workspace sees this name. Existing links don't change.
                    </p>

                    {hasSaveFailed && (
                        <p role="alert" className="mt-3 text-[15px] text-error">
                            Couldn't save the name. Try again.
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={isSaving}
                        className="mt-4 h-12 rounded-lg bg-ink px-6 text-base font-semibold text-white focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-focus"
                    >
                        Save name
                    </button>
                </form>
            </div>
        </main>
    );
}
