// the mascot and wordmark; the text size comes from the caller
export default function Logo({ className, onDark = false }: { className: string; onDark?: boolean }) {
    // the black parts of the mascot are white on a dark background
    const mascotFile = onDark ? "/logos/recept-mascot-for-dark.svg" : "/logos/recept-mascot.svg";

    return (
        <div className="flex items-center gap-2.5">
            <img src={mascotFile} alt="" width={48} height={36} />
            <span className={`font-heading font-bold tracking-[-0.5px] ${className}`}>Recept</span>
        </div>
    );
}
