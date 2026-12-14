import { JSX } from "react";
import { useMessageComposer, useMessageContext } from "stream-chat-react";
import { CloseIcon, Reply } from "@/components/icons";

// Stream's built-in reaction types, so they show up in <ReactionsList />.
const QUICK_REACTIONS: Array<{ type: string; emoji: string; label: string }> = [
    { type: "like", emoji: "👍", label: "Thumbs up" },
    { type: "love", emoji: "❤️", label: "Heart" },
    { type: "haha", emoji: "😂", label: "Laugh" },
    { type: "wow", emoji: "😮", label: "Wow" },
];

/** Toolbar that appears in the top-right corner of a message on hover. */
export default function MessageOptions(): JSX.Element {
    const { message, handleReaction, handleDelete, isMyMessage } = useMessageContext();
    // The message box's state (text, attachments, the message you're replying to)
    const messageComposer = useMessageComposer();

    function reply() {
        // WhatsApp-style: the next message you send has this one attached as a quote
        messageComposer.setQuotedMessage(message);
        document.querySelector<HTMLTextAreaElement>('.str-chat__message-textarea')?.focus();
    }

    return (
        <div className="absolute -top-4 right-4 z-10 hidden items-center rounded-md border border-black/30 bg-shear-main shadow-md group-hover:flex">
            {QUICK_REACTIONS.map((reaction) => (
                <button
                    key={reaction.type}
                    type="button"
                    title={reaction.label}
                    aria-label={`React with ${reaction.label}`}
                    className="flex h-8 w-8 items-center justify-center rounded text-base transition-colors hover:bg-shear-hover"
                    onClick={(event) => handleReaction(reaction.type, event)}
                >
                    {reaction.emoji}
                </button>
            ))}

            <button
                type="button"
                title="Reply"
                aria-label="Reply"
                className="flex h-8 w-8 items-center justify-center rounded text-shear-muted transition-colors hover:bg-shear-hover hover:text-shear-text"
                onClick={reply}
            >
                <Reply className="h-5 w-5" />
            </button>

            {isMyMessage() && (
                <button
                    type="button"
                    title="Delete message"
                    aria-label="Delete message"
                    className="flex h-8 w-8 items-center justify-center rounded text-shear-red transition-colors hover:bg-shear-red hover:text-white"
                    onClick={(event) => {
                        if (window.confirm("Delete this message?")) {
                            handleDelete(event);
                        }
                    }}
                >
                    <CloseIcon className="h-5 w-5" />
                </button>
            )}
        </div>
    );
}
