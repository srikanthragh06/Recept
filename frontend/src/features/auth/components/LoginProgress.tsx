export type LoginStatus = "loading" | "success" | "failed";

// the "Google ——— Recept" line above the callback heading
export default function LoginProgress({ status }: { status: LoginStatus }) {
    return (
        <div className="flex items-center gap-3 text-[15px] font-semibold">
            <span>Google</span>

            {/* loading: a segment slides along the bar */}
            {status === "loading" && (
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-track">
                    <div className="h-full w-[45%] animate-progress-slide rounded-full bg-tangerine motion-reduce:animate-none" />
                </div>
            )}

            {/* success: a full bar */}
            {status === "success" && <div className="h-1.5 flex-1 rounded-full bg-ink" />}

            {/* failed: the bar is broken by a cross */}
            {status === "failed" && (
                <>
                    <div className="h-1.5 flex-1 rounded-full bg-error" />
                    <span className="text-xl leading-none text-error" aria-hidden>
                        ✕
                    </span>
                    <div className="h-1.5 flex-1 rounded-full bg-track" />
                </>
            )}

            <span className={status === "success" ? "text-ink" : "text-muted"}>Recept</span>
        </div>
    );
}
