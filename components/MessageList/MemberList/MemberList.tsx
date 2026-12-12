import { JSX, useEffect, useState } from 'react';
import type { ChannelMemberResponse } from 'stream-chat';
import { useChannelStateContext, useChatContext } from 'stream-chat-react';
import { useMemberListContext } from '@/contexts/memberListContext';
import { isDirectMessage } from '@/lib/channels';
import Avatar from '@/components/Avatar';

/**
 * Discord-style member list on the right of a text channel: everyone who is
 * in this channel, split into Online and Offline. Toggled with the members
 * button in the channel header.
 */
export default function MemberList(): JSX.Element | null {
    const { client } = useChatContext();
    const { channel, thread } = useChannelStateContext();
    const { open } = useMemberListContext();

    // Re-render when someone comes online / goes offline, joins or changes their name
    const [, setVersion] = useState(0);
    useEffect(() => {
        const bump = () => setVersion((version) => version + 1);
        const subscriptions = [
            client.on('user.presence.changed', bump),
            client.on('user.updated', bump),
            channel.on('member.added', bump),
            channel.on('member.removed', bump),
        ];
        return () => subscriptions.forEach((subscription) => subscription.unsubscribe());
    }, [client, channel]);

    // Hidden for DMs, when turned off, and while a thread is open (not enough room)
    if (!open || thread || isDirectMessage(channel)) return null;

    const members = Object.values(channel.state.members).filter((member) => member.user);
    const byName = (a: ChannelMemberResponse, b: ChannelMemberResponse) =>
        nameOf(a).localeCompare(nameOf(b));
    const online = members.filter((member) => member.user?.online).sort(byName);
    const offline = members.filter((member) => !member.user?.online).sort(byName);

    return (
        <aside
            aria-label="Members"
            className="hidden w-60 shrink-0 flex-col overflow-y-auto bg-shear-sidebar px-2 pt-6 pb-4 lg:flex"
        >
            <MemberGroup title={`Online — ${online.length}`} members={online} myId={client.userID} />
            <MemberGroup title={`Offline — ${offline.length}`} members={offline} myId={client.userID} dimmed />
        </aside>
    );
}

function nameOf(member: ChannelMemberResponse): string {
    return member.user?.name || member.user?.username || member.user_id || '';
}

function MemberGroup({
    title,
    members,
    myId,
    dimmed = false,
}: {
    title: string;
    members: ChannelMemberResponse[];
    myId?: string;
    dimmed?: boolean;
}): JSX.Element | null {
    if (members.length === 0) return null;
    return (
        <section className="mb-6">
            <h3 className="mb-1 px-2 text-xs font-semibold tracking-wide text-shear-muted uppercase">{title}</h3>
            <ul>
                {members.map((member) => (
                    <li
                        key={member.user_id ?? member.user?.id}
                        className={`group flex items-center gap-3 rounded px-2 py-1.5 transition-colors hover:bg-shear-hover ${
                            dimmed ? 'opacity-40 hover:opacity-100' : ''
                        }`}
                        title={member.user?.username ? `@${member.user.username}` : undefined}
                    >
                        <span className={`relative shrink-0 ${member.user?.online ? 'online-icon online-icon--sidebar' : ''}`}>
                            <Avatar name={nameOf(member)} image={member.user?.image as string | undefined} size={32} />
                        </span>
                        <span className="min-w-0 flex-1">
                            <span className="block truncate text-[15px] font-medium text-shear-text group-hover:text-shear-strong">
                                {nameOf(member)}
                                {member.user?.id === myId && (
                                    <span className="ml-1 text-xs font-normal text-shear-faint">(you)</span>
                                )}
                            </span>
                            {member.user?.username && (
                                <span className="block truncate text-xs text-shear-faint">@{member.user.username}</span>
                            )}
                        </span>
                    </li>
                ))}
            </ul>
        </section>
    );
}
