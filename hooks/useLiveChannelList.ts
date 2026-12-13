import { useEffect, useRef } from 'react';
import { useChatContext } from 'stream-chat-react';
import { useDiscordContext } from '@/contexts/discordContext';

/** Chat events that mean "the list of channels you can see changed". */
const CHANNEL_LIST_EVENTS = [
    'notification.added_to_channel', // someone made a channel with you in it, invited you, or opened a DM
    'notification.removed_from_channel',
    'channel.deleted',
    'channel.updated', // e.g. renamed
] as const;

/**
 * Keeps the channel list of the open server (or the DM list) up to date
 * without refreshing the page.
 */
export function useLiveChannelList() {
    const { client } = useChatContext();
    const { server, changeServer } = useDiscordContext();

    // Always reload the server that is open *now*, not the one open when the
    // listener was set up
    const serverRef = useRef(server);
    useEffect(() => {
        serverRef.current = server;
    }, [server]);

    useEffect(() => {
        let timer: ReturnType<typeof setTimeout> | undefined;
        const reload = () => {
            // One invite = one event per channel, so wait a moment and reload once
            clearTimeout(timer);
            timer = setTimeout(() => changeServer(serverRef.current, client), 300);
        };
        const subscriptions = CHANNEL_LIST_EVENTS.map((type) => client.on(type, reload));
        return () => {
            clearTimeout(timer);
            subscriptions.forEach((subscription) => subscription.unsubscribe());
        };
    }, [client, changeServer]);
}
