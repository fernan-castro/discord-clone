import type { Channel, StreamChat } from 'stream-chat';

/** A 1-on-1 conversation (not part of a server). */
export function isDirectMessage(channel: Channel | undefined): boolean {
    if (!channel) return false;
    if (channel.data?.isDirectMessage) return true;
    const memberCount = channel.data?.member_count ?? Object.keys(channel.state.members).length;
    return !channel.data?.data?.server && memberCount === 2;
}

/** The other person in a DM (undefined for server channels). */
export function otherMemberOf(channel: Channel | undefined, client: StreamChat) {
    if (!channel) return undefined;
    return Object.values(channel.state.members).find((member) => member.user?.id !== client.userID)
        ?.user;
}
