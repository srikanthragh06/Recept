// one line of text in the middle of the screen, for waiting and errors
export default function CenteredMessage({ text }: { text: string }) {
    return (
        <div className="flex min-h-dvh items-center justify-center bg-white px-6 text-center font-body text-[17px] text-secondary">
            <p>{text}</p>
        </div>
    );
}
