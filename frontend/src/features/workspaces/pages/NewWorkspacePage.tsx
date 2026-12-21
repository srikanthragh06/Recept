import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import Logo from "../../../components/Logo";
import { useLogout } from "../../auth/hooks/useLogout";
import { useCreateWorkspace } from "../hooks/useCreateWorkspace";
import { saveLastWorkspaceSlug } from "../lastWorkspace";

export default function NewWorkspacePage() {
    const [name, setName] = useState("");
    const navigate = useNavigate();
    const { mutate: createWorkspace, isPending: isCreating, isError: hasCreateFailed } = useCreateWorkspace();
    const { mutate: logout } = useLogout();

    function handleSubmit(event: FormEvent) {
        event.preventDefault();

        // create it, remember it, and open it
        createWorkspace(
            { name },
            {
                onSuccess: ({ slug }) => {
                    saveLastWorkspaceSlug(slug);
                    navigate(`/w/${slug}`);
                },
            },
        );
    }

    return (
        <div className="flex min-h-dvh flex-col bg-white px-6 py-8 font-body text-ink sm:px-10">
            {/* the logo leads back to a workspace, for people who already have one */}
            <header className="flex items-center justify-between">
                <Link to="/" className="rounded focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-focus">
                    <Logo className="text-[23px]" />
                </Link>
                <button
                    type="button"
                    onClick={() => {
                        logout();
                    }}
                    className="cursor-pointer text-[15px] font-semibold underline focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-focus"
                >
                    Log out
                </button>
            </header>

            <main className="flex flex-1 items-center justify-center py-10">
                <div className="w-full max-w-[440px]">
                    <h1 className="font-heading text-4xl leading-[1.05] font-bold tracking-[-1px] sm:text-5xl sm:tracking-[-1.5px]">
                        Name your workspace
                    </h1>
                    <p className="mt-5 text-lg leading-[1.55] text-secondary">
                        Usually your business name. Your team, agents and conversations live inside it.
                    </p>

                    <form onSubmit={handleSubmit} className="mt-6">
                        <label htmlFor="workspace-name" className="block text-[15px] font-semibold">
                            Workspace name
                        </label>
                        <input
                            id="workspace-name"
                            type="text"
                            value={name}
                            onChange={(event) => {
                                setName(event.target.value);
                            }}
                            placeholder="Smile Dental"
                            maxLength={100}
                            autoComplete="organization"
                            className="mt-1.5 h-12 w-full rounded-lg border border-dashed-on-dark px-3.5 text-[17px] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-focus"
                        />

                        {hasCreateFailed && (
                            <p role="alert" className="mt-3 text-[15px] text-error">
                                Couldn't create the workspace. Try again.
                            </p>
                        )}

                        <button
                            type="submit"
                            disabled={isCreating || name.trim() === ""}
                            className="mt-5 flex h-13 w-full cursor-pointer items-center justify-center rounded-lg bg-ink text-[17px] font-semibold text-white focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-focus disabled:cursor-default"
                        >
                            Create workspace
                        </button>
                    </form>

                    <p className="mt-5 text-[15px] leading-[1.6] text-secondary">
                        Joining a team that already uses Recept? Ask an admin for an invite link.
                    </p>
                </div>
            </main>
        </div>
    );
}
