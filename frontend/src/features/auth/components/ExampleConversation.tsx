// a fixed example chat, shown beside the login form
const exampleMessages = [
    { speaker: "Customer", text: "Hi, can I move Thursday's appointment to Friday?" },
    { speaker: "Recept agent", text: "Sure. Friday has 11:00 or 4:30 free. Which suits you?" },
    { speaker: "Customer", text: "4:30. And can I get a refund for last week?" },
    {
        speaker: "Recept agent",
        text: "Done, you're booked for Friday at 4:30. For the refund, our team will get back to you on your number.",
    },
];

export default function ExampleConversation() {
    return (
        <div className="w-full max-w-[560px]">
            <h2 className="max-w-[500px] font-heading text-[34px] leading-[1.15] font-semibold tracking-[-0.5px] text-white">
                It's 11 at night and a customer wants to move an appointment.
            </h2>

            <div className="mt-9 flex flex-col gap-4">
                {/* one bubble per message, with the speaker's name above it */}
                {exampleMessages.map((message) => {
                    // the agent sits on the right in tangerine, the customer on the left in white
                    const isAgent = message.speaker === "Recept agent";
                    return (
                        <div
                            key={message.text}
                            className={`flex flex-col gap-1.5 ${isAgent ? "items-end" : "items-start"}`}
                        >
                            <span className="text-[13px] leading-4 font-semibold text-on-dark-muted">{message.speaker}</span>
                            <p
                                className={`max-w-[356px] px-[18px] py-3.5 leading-[1.45] text-ink ${
                                    isAgent
                                        ? "rounded-[18px_4px_18px_18px] bg-tangerine"
                                        : "rounded-[4px_18px_18px_18px] bg-white"
                                }`}
                            >
                                {message.text}
                            </p>
                        </div>
                    );
                })}

                {/* the handoff to a person */}
                <p className="self-center rounded-full border-[1.5px] border-dashed border-dashed-on-dark px-[18px] py-2.5 text-center text-sm text-white">
                    Passed to Meera, since refunds need a person
                </p>
            </div>
        </div>
    );
}
