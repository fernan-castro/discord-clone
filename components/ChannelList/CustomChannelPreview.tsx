import { JSX, useEffect, useState } from "react";
import { Channel } from "stream-chat";
import { useChatContext } from "stream-chat-react";
import { Hash } from "@/components/icons";
import { useVoiceContext } from "@/contexts/voiceContext";
import { useFriendsContext } from "@/contexts/friendsContext";
import { useDiscordContext } from "@/contexts/discordContext";
import { isDirectMessage, otherMemberOf } from "@/lib/channels";
import Avatar from "@/components/Avatar";

export default function CustomChannelPreview({ channel }: { channel: Channel }): JSX.Element {
    const { client, channel: activeChannel, setActiveChannel } = useChatContext();
    const { showCall, setShowCall } = useVoiceContext();
    const { friendsOpen, setFriendsOpen, online } = useFriendsContext();
    const { server } = useDiscordContext();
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

    const friendsPageShown = friendsOpen && !server;
    const isActive = !showCall && !friendsPageShown && activeChannel?.cid === channel.cid;
    const hasUnread = !isActive && channel.countUnread() > 0;
    // Direct messages have no name: show the other person instead.
    const isDM = isDirectMessage(channel);
    const other = otherMemberOf(channel, client);
    const name = isDM
        ? other?.name || other?.username || other?.id || "Unknown"
        : channel.data?.name || "channel";
    const otherOnline = other ? (online[other.id] ?? !!other.online) : false;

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
                    setFriendsOpen(false);
                }}
            >
                {isDM ? (
                    <span className={`relative shrink-0 ${otherOnline ? "online-icon online-icon--sidebar" : ""}`}>
                        <Avatar name={name} image={other?.image as string | undefined} size={28} />
                    </span>
                ) : (
                    <Hash className="h-5 w-5 shrink-0" />
                )}
                <span className="truncate">{name}</span>
            </button>
        </div>
    );
}
