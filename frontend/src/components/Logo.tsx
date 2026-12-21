// the mascot and wordmark; the text size comes from the caller
export default function Logo({ className }: { className: string }) {
    return (
        <div className="flex items-center gap-2.5">
            <img src="/logos/recept-mascot.svg" alt="" width={48} height={36} />
            <span className={`font-heading font-bold tracking-[-0.5px] ${className}`}>Recept</span>
        </div>
    );
}
