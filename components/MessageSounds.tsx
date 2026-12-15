import { useEffect, useRef } from 'react';
import { Event } from 'stream-chat';
import { useChatContext } from 'stream-chat-react';
import { playSound } from '@/lib/sounds';

/**
 * Plays the new-message sound for messages in a channel you're not looking
 * at (or while the tab is in the background), or the mention sound instead
 * when that message @mentions you. Renders nothing.
 */
export default function MessageSounds(): null {
    const { client, channel } = useChatContext();
    const activeCid = useRef(channel?.cid);
    useEffect(() => {
        activeCid.current = channel?.cid;
    }, [channel?.cid]);

    useEffect(() => {
        const myId = client.userID;
        const subscription = client.on('message.new', (event: Event) => {
            const message = event.message;
            if (!message || !myId || message.user?.id === myId) return;
            // Thread replies that don't show in the channel stay quiet
            if (message.parent_id && !message.show_in_channel) return;

            // Already reading that channel: no sound, like Discord
            const looking = event.cid === activeCid.current && !document.hidden && document.hasFocus();
            if (looking) return;
            const mentioned = message.mentioned_users?.some((user) => user.id === myId);
            playSound(mentioned ? 'mention' : 'message');
        });
        return () => subscription.unsubscribe();
    }, [client]);

    return null;
}
