'use client';

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useChatContext } from 'stream-chat-react';
import type { FriendAction, FriendProfile, FriendsResponse } from '@/models/friends';
import { useDiscordContext } from './discordContext';
import type { UserObject } from '@/models/UserObject';

type FriendsState = {
    friends: FriendProfile[];
    incoming: FriendProfile[];
    outgoing: FriendProfile[];
    /** userId -> online, for friends only (from Stream presence) */
    online: Record<string, boolean>;
    loaded: boolean;
    /** True while the main area shows the Friends page (Direct Messages home). */
    friendsOpen: boolean;
    setFriendsOpen: (open: boolean) => void;
    /** Returns the message to show (success or error). */
    sendRequest: (username: string) => Promise<{ ok: boolean; message: string }>;
    respond: (action: 'accept' | 'decline' | 'cancel' | 'remove', userId: string) => Promise<void>;
    /** Opens (creating if needed) the DM with a friend. */
    openDirectMessage: (userId: string) => Promise<void>;
};

const FriendsContext = createContext<FriendsState>({
    friends: [],
    incoming: [],
    outgoing: [],
    online: {},
    loaded: false,
    friendsOpen: true,
    setFriendsOpen: () => {},
    sendRequest: async () => ({ ok: false, message: '' }),
    respond: async () => {},
    openDirectMessage: async () => {},
});

const EMPTY: FriendsResponse = { friends: [], incoming: [], outgoing: [] };

export function FriendsContextProvider({ children }: { children: React.ReactNode }) {
    const { client, setActiveChannel } = useChatContext();
    const { changeServer } = useDiscordContext();
    const [data, setData] = useState<FriendsResponse>(EMPTY);
    const [loaded, setLoaded] = useState(false);
    const [online, setOnline] = useState<Record<string, boolean>>({});
    const [friendsOpen, setFriendsOpen] = useState(true);

    const reload = useCallback(async () => {
        try {
            // no-store: always ask the server, never reuse an old answer
            const response = await fetch('/api/friends', { cache: 'no-store' });
            if (!response.ok) throw new Error(`GET /api/friends failed (${response.status})`);
            const next: FriendsResponse = await response.json();
            setData(next);
            setLoaded(true);

            // Who of my friends is online? (presence: true also keeps us
            // subscribed to their online/offline changes)
            const ids = next.friends.map((friend) => friend.id);
            if (ids.length > 0) {
                const { users } = await client.queryUsers(
                    { id: { $in: ids } },
                    {},
                    { presence: true }
                );
                setOnline(Object.fromEntries(users.map((user) => [user.id, !!user.online])));
            }
        } catch (err) {
            console.error('[friends]', err);
        }
    }, [client]);

    // Load once, then reload whenever the server tells us something changed
    // (someone sent / accepted / removed a request), and keep online status live.
    useEffect(() => {
        let cancelled = false;
        const run = () => {
            if (!cancelled) reload();
        };
        run();

        const subscription = client.on((event) => {
            if (event.type === 'friends.updated') run();
            if (event.type === 'user.presence.changed' && event.user) {
                const user = event.user;
                setOnline((current) =>
                    user.id in current ? { ...current, [user.id]: !!user.online } : current
                );
            }
        });
        // Safety net: also refresh when you come back to the tab (e.g. if the
        // live signal was missed while the computer was asleep)
        const onVisible = () => {
            if (document.visibilityState === 'visible') run();
        };
        document.addEventListener('visibilitychange', onVisible);
        // ...and when the chat connection comes back after being offline
        const reconnect = client.on('connection.recovered', run);

        return () => {
            cancelled = true;
            subscription.unsubscribe();
            reconnect.unsubscribe();
            document.removeEventListener('visibilitychange', onVisible);
        };
    }, [client, reload]);

    const post = useCallback(async (body: FriendAction) => {
        const response = await fetch('/api/friends', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
        });
        const result = await response.json().catch(() => ({}));
        return { ok: response.ok, message: String(result.message || result.error || '') };
    }, []);

    const sendRequest = useCallback(
        async (username: string) => {
            const result = await post({ action: 'request', username });
            if (result.ok) await reload();
            return result;
        },
        [post, reload]
    );

    const respond = useCallback(
        async (action: 'accept' | 'decline' | 'cancel' | 'remove', userId: string) => {
            const result = await post({ action, userId });
            if (!result.ok) console.error('[friends]', result.message);
            await reload();
        },
        [post, reload]
    );

    const openDirectMessage = useCallback(
        async (userId: string) => {
            const response = await fetch('/api/friends/dm', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId }),
            });
            const result = await response.json().catch(() => ({}));
            if (!response.ok) {
                window.alert(result.error || 'Could not open the conversation.');
                return;
            }
            const channel = client.channel('messaging', result.channelId);
            await channel.watch();
            // Refresh the DM list so the conversation shows on the left
            await changeServer(undefined, client);
            setActiveChannel(channel);
            setFriendsOpen(false);
        },
        [client, changeServer, setActiveChannel]
    );

    return (
        <FriendsContext.Provider
            value={{
                ...data,
                online,
                loaded,
                friendsOpen,
                setFriendsOpen,
                sendRequest,
                respond,
                openDirectMessage,
            }}
        >
            {children}
        </FriendsContext.Provider>
    );
}

export const useFriendsContext = () => useContext(FriendsContext);

/** Your friends in the shape the "add members" lists use. */
export function useFriendUsers(): UserObject[] {
    const { friends, online } = useFriendsContext();
    return friends.map((friend) => ({
        id: friend.id,
        name: friend.name,
        username: friend.username,
        image: friend.image,
        online: !!online[friend.id],
    }));
}
