import { JSX } from "react";
import {
    Attachment,
    MessageRepliesCountButton,
    MessageText,
    ReactionsList,
    useMessageContext,
} from "stream-chat-react";
import Avatar from "@/components/Avatar";
import MessageOptions from "./MessageOptions";

export default function CustomMessage(): JSX.Element | null {
    const { message, groupStyles, handleOpenThread, threadList } = useMessageContext();

    if (message.type === "system") {
        return (
            <p className="px-4 py-1 text-center text-xs text-shear-faint">{message.text}</p>
        );
    }

    if (message.deleted_at || message.type === "deleted") {
        return (
            <p className="py-1 pr-4 pl-[72px] text-sm text-shear-faint italic">
                This message was deleted.
            </p>
        );
    }

    // Like Discord: only the first message of a group shows the avatar and name.
    const groupStyle = groupStyles?.[0];
    const showHeader = !groupStyle || groupStyle === "top" || groupStyle === "single";
    const createdAt = message.created_at ? new Date(message.created_at) : undefined;
    const hasAttachments = (message.attachments?.length ?? 0) > 0;
    const hasReactions = Object.keys(message.reaction_groups ?? {}).length > 0;

    return (
        <div
            className={`group relative flex gap-4 pr-12 pl-4 transition-colors duration-75 hover:bg-black/[0.07] ${
                showHeader ? "mt-4 pt-0.5 pb-0.5" : "py-0.5"
            }`}
        >
            <div className="w-10 shrink-0">
                {showHeader ? (
                    <Avatar name={message.user?.name || message.user?.id} image={message.user?.image} size={40} />
                ) : (
                    createdAt && (
                        <span className="invisible block pt-1 text-right text-[11px] text-shear-faint group-hover:visible">
                            {createdAt.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}
                        </span>
                    )
                )}
            </div>

            <div className="min-w-0 flex-1">
                {showHeader && (
                    <div className="flex items-baseline gap-2">
                        <span
                            className="font-medium text-shear-strong"
                            title={message.user?.username ? `@${message.user.username}` : undefined}
                        >
                            {message.user?.name || message.user?.username || message.user?.id}
                        </span>
                        {createdAt && (
                            <span className="text-xs text-shear-faint">{formatDate(createdAt)}</span>
                        )}
                    </div>
                )}

                {message.text && (
                    <MessageText
                        customWrapperClass="shear-message-text"
                        customInnerClass="shear-message-text-inner"
                    />
                )}

                {hasAttachments && (
                    <div className="mt-1 max-w-md">
                        <Attachment attachments={message.attachments ?? []} />
                    </div>
                )}

                {hasReactions && (
                    <div className="mt-1">
                        <ReactionsList />
                    </div>
                )}

                {!threadList && !!message.reply_count && (
                    <MessageRepliesCountButton
                        onClick={handleOpenThread}
                        reply_count={message.reply_count}
                    />
                )}
            </div>

            <MessageOptions />
        </div>
    );
}

function formatDate(date: Date): string {
    const now = new Date();
    const yesterday = new Date();
    yesterday.setDate(now.getDate() - 1);
    const time = date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

    if (date.toDateString() === now.toDateString()) return `Today at ${time}`;
    if (date.toDateString() === yesterday.toDateString()) return `Yesterday at ${time}`;
    return `${date.toLocaleDateString("en-US", { dateStyle: "medium" })} ${time}`;
}
