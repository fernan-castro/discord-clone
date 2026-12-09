import { JSX, useEffect, useState } from "react";
import { Channel } from "stream-chat";
import { useChatContext } from "stream-chat-react";
import { Hash } from "@/components/icons";
import { useVoiceContext } from "@/contexts/voiceContext";

export default function CustomChannelPreview({ channel }: { channel: Channel }): JSX.Element {
    const { client, channel: activeChannel, setActiveChannel } = useChatContext();
    const { showCall, setShowCall } = useVoiceContext();
    // Re-render when something happens in the channel (new message, read, ...)
    // so the unread indicator stays up to date.
    const [, setVersion] = useState(0);
    useEffect(() => {
        const subscription = channel.on((event) => {
            if (event.type !== "typing.start" && event.type !== "typing.stop") {
                setVersion((version) => version + 1);
            }
        });
        return () => subscription.unsubscribe();
    }, [channel]);

    const isActive = !showCall && activeChannel?.cid === channel.cid;
    const hasUnread = !isActive && channel.countUnread() > 0;
    // Direct messages have no name: show the other person's name instead.
    const otherMember = Object.values(channel.state.members).find(
        (member) => member.user?.id !== client.userID
    );
    const name = channel.data?.name || otherMember?.user?.name || otherMember?.user?.id || "channel";

    return (
        <div className={`mx-2 ${hasUnread ? "channel-container" : ""}`}>
            <button
                type="button"
                className={`channel-row ${isActive ? "channel-row--active" : ""} ${
                    hasUnread ? "channel-row--unread" : ""
                }`}
                onClick={() => {
                    setActiveChannel(channel);
                    // Stay in the voice channel, but show the text chat.
                    setShowCall(false);
                }}
            >
                <Hash className="h-5 w-5 shrink-0" />
                <span className="truncate">{name}</span>
            </button>
        </div>
    );
}
