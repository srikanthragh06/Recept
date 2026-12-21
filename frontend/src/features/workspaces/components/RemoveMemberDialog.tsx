import * as Dialog from "@radix-ui/react-dialog";
import type { Member } from "@recept/shared";
import { useRemoveMember } from "../hooks/useRemoveMember";

type RemoveMemberDialogProps = {
    member: Member;
    slug: string;
    workspaceName: string;
    onClose: () => void;
};

// asks before removing someone from the workspace
export default function RemoveMemberDialog({ member, slug, workspaceName, onClose }: RemoveMemberDialogProps) {
    const { mutate: removeMember, isPending: isRemoving, isError: hasRemoveFailed } = useRemoveMember(slug);

    // Google does not always give a name
    const displayName = member.name ?? member.email;
    const firstName = displayName.split(" ")[0];

    return (
        // Radix closes it on Escape or a click outside
        <Dialog.Root open onOpenChange={onClose}>
            <Dialog.Portal>
                <Dialog.Overlay className="fixed inset-0 bg-black/50" />
                <Dialog.Content className="fixed top-1/2 left-1/2 max-h-[calc(100dvh-2.5rem)] w-[calc(100%-2.5rem)] max-w-110 -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-xl bg-white p-6 sm:p-8 font-body text-ink">
                    <Dialog.Title className="font-heading text-[28px] leading-8 font-bold tracking-[-0.5px]">
                        Remove {displayName}?
                    </Dialog.Title>
                    <Dialog.Description className="mt-5 text-[17px] leading-[26px] text-secondary">
                        {firstName} will lose access to {workspaceName} straight away. To bring {firstName} back, you'll
                        need to send a new invite.
                    </Dialog.Description>

                    {hasRemoveFailed && (
                        <p role="alert" className="mt-3 text-[15px] text-error">
                            Couldn't remove {firstName}. Try again.
                        </p>
                    )}

                    <div className="mt-6 flex flex-wrap justify-end gap-3">
                        <Dialog.Close className="h-12 rounded-lg border border-ink px-6 text-base font-semibold focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-focus">
                            Cancel
                        </Dialog.Close>
                        <button
                            type="button"
                            disabled={isRemoving}
                            onClick={() => {
                                removeMember(member.id, { onSuccess: onClose });
                            }}
                            className="h-12 rounded-lg bg-error px-6 text-base font-semibold text-white focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-focus"
                        >
                            Remove {firstName}
                        </button>
                    </div>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    );
}
