// the whole screen while a workspace is being opened
export default function WorkspaceLoading() {
    return (
        <div
            className="flex min-h-dvh flex-col items-center justify-center bg-white px-6 font-body"
            role="status"
        >
            <img
                src="/logos/recept-mascot.svg"
                alt=""
                width={128}
                height={96}
            />

            {/* a segment slides along the bar */}
            <div className="mt-8 h-1.5 w-50 overflow-hidden rounded-full bg-track">
                <div className="h-full w-[45%] animate-progress-slide rounded-full bg-tangerine motion-reduce:animate-none" />
            </div>

            <p className="mt-7 text-[17px] text-secondary">
                Opening your workspace
            </p>
        </div>
    );
}
