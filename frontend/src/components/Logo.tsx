// the mascot and wordmark in one picture; the height comes from the caller
export default function Logo({ className }: { className: string }) {
    return <img src="/logos/recept-lockup.svg" alt="Recept" className={`w-auto self-start ${className}`} />;
}
