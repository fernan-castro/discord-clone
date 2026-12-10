import { JSX } from "react";
import { useChannelStateContext, useChatContext } from "stream-chat-react";
import { isDirectMessage, otherMemberOf } from "@/lib/channels";
import Avatar from "@/components/Avatar";
import { Hash, Users } from "@/components/icons";

export default function CustomChannelHeader(): JSX.Element {
    const { channel } = useChannelStateContext();
    const { client } = useChatContext();
    const isDM = isDirectMessage(channel);
    const other = otherMemberOf(channel, client);
    const name = isDM
        ? other?.name || other?.username || "Direct Message"
        : channel?.data?.name || "channel";
    const memberCount = channel?.data?.member_count ?? Object.keys(channel?.state.members ?? {}).length;

    return (
        <header className="flex h-12 shrink-0 items-center gap-2 border-b border-black/25 bg-shear-main px-4 shadow-[0_1px_0_rgba(4,4,5,0.2)]">
            {isDM ? (
                <Avatar name={name} image={other?.image as string | undefined} size={24} />
            ) : (
                <Hash className="h-6 w-6 text-shear-faint" />
            )}
            <h2 className="truncate font-semibold text-shear-strong">{name}</h2>
            {isDM && other?.username && (
                <span className="truncate text-sm text-shear-muted">@{other.username}</span>
            )}
            {!isDM && memberCount > 0 && (
                <span className="ml-auto flex items-center gap-1.5 text-sm text-shear-muted" title="Members">
                    <Users className="h-5 w-5" />
                    {memberCount}
                </span>
            )}
        </header>
    );
}
