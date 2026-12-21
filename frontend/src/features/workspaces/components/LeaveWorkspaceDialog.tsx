import * as Dialog from "@radix-ui/react-dialog";
import { useLeaveWorkspace } from "../hooks/useLeaveWorkspace";

type LeaveWorkspaceDialogProps = {
    slug: string;
    workspaceName: string;
    isOnlyAdmin: boolean;
    onClose: () => void;
};

// asks before leaving; the only admin is told why they cannot
export default function LeaveWorkspaceDialog({ slug, workspaceName, isOnlyAdmin, onClose }: LeaveWorkspaceDialogProps) {
    const { mutate: leaveWorkspace, isPending: isLeaving, isError: hasLeaveFailed } = useLeaveWorkspace(slug);

    return (
        // Radix closes it on Escape or a click outside
        <Dialog.Root open onOpenChange={onClose}>
            <Dialog.Portal>
                <Dialog.Overlay className="fixed inset-0 bg-black/50" />
                <Dialog.Content className="fixed top-1/2 left-1/2 max-h-[calc(100dvh-2.5rem)] w-[calc(100%-2.5rem)] max-w-110 -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-xl bg-white p-6 sm:p-8 font-body text-ink">
                    <Dialog.Title className="font-heading text-[28px] leading-8 font-bold tracking-[-0.5px]">
                        {isOnlyAdmin ? "Make someone else an admin first" : `Leave ${workspaceName}?`}
                    </Dialog.Title>
                    <Dialog.Description className="mt-5 text-[17px] leading-[26px] text-secondary">
                        {isOnlyAdmin
                            ? `You're the only admin of ${workspaceName}. Choose another admin before you leave.`
                            : "You'll lose access straight away. An admin can invite you again."}
                    </Dialog.Description>

                    {hasLeaveFailed && !isOnlyAdmin && (
                        <p role="alert" className="mt-3 text-[15px] text-error">
                            Couldn't leave the workspace. Try again.
                        </p>
                    )}

                    <div className="mt-6 flex flex-wrap justify-end gap-3">
                        {isOnlyAdmin ? (
                            <Dialog.Close className="h-12 rounded-lg bg-ink px-6 text-base font-semibold text-white focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-focus">
                                OK
                            </Dialog.Close>
                        ) : (
                            <>
                                <Dialog.Close className="h-12 rounded-lg border border-ink px-6 text-base font-semibold focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-focus">
                                    Stay
                                </Dialog.Close>
                                <button
                                    type="button"
                                    disabled={isLeaving}
                                    onClick={() => {
                                        leaveWorkspace();
                                    }}
                                    className="h-12 rounded-lg bg-error px-6 text-base font-semibold text-white focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-focus"
                                >
                                    Leave workspace
                                </button>
                            </>
                        )}
                    </div>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    );
}
