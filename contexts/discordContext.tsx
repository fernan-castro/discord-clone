'use client';

import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { Channel, ChannelFilters, StreamChat } from 'stream-chat';
import { StreamVideoClient } from '@stream-io/video-react-sdk';
import { v4 as uuidv4 } from 'uuid';

type DiscordState = {
    server?: DiscordServer;
    channelsByCategories: Map<string, Array<Channel>>;
    /** Everyone who is in the selected server (members of any of its channels). */
    serverMemberIds: string[];
    /**
     * Goes up by one every time a server / channel / voice channel is created,
     * so components (server list, voice channel list) know to reload.
     */
    refreshKey: number;
    changeServer: (server: DiscordServer | undefined, client: StreamChat) => void;
    createServer: (
        client: StreamChat,
        name: string,
        imageUrl: string,
        userIds: string[]
    ) => Promise<void>;
    createChannel: (
        client: StreamChat,
        name: string,
        category: string,
        userIds: string[]
    ) => Promise<void>;
    createCall: (
        client: StreamVideoClient,
        server: DiscordServer,
        channelName: string,
        userIds: string[]
    ) => Promise<void>;
};

const initialValue: DiscordState = {
    server: undefined,
    channelsByCategories: new Map(),
    serverMemberIds: [],
    refreshKey: 0,
    changeServer: () => {},
    createServer: async () => {},
    createChannel: async () => {},
    createCall: async () => {},
};

const DiscordContext = createContext<DiscordState>(initialValue);

export const DiscordContextProvider = ({
    children,
}: {
    children: React.ReactNode;
}) => {
    const [server, setServer] = useState<DiscordServer | undefined>();
    const [channelsByCategories, setChannelsByCategories] = useState<
        Map<string, Array<Channel>>
    >(new Map());
    const [refreshKey, setRefreshKey] = useState(0);

    const changeServer = useCallback(
        async (server: DiscordServer | undefined, client: StreamChat) => {
            const filters: ChannelFilters = {
                type: 'messaging',
                members: { $in: [client.userID as string] },
            };
            if (!server) {
                filters.member_count = 2; // 2 people = a direct message
            }

            const channels = await client.queryChannels(filters, [], {
                watch: true,
                state: true,
                // Keep members' online / offline status up to date
                presence: true,
                // Stream returns only 10 channels unless asked for more (30 is the maximum)
                limit: 30,
            });
            const channelsByCategories = new Map<string, Array<Channel>>();
            if (server) {
                const serverChannels = channels.filter(
                    (channel) => channel.data?.data?.server === server.name
                );
                const categories = new Set<string>(
                    serverChannels.map((channel) => channel.data?.data?.category ?? "Text Channels")
                );

                for (const category of Array.from(categories)) {
                    channelsByCategories.set(
                        category,
                        serverChannels.filter(
                            (channel) => (channel.data?.data?.category ?? "Text Channels") === category
                        )
                    );
                }
            } else {
                // Two-person channels that belong to a server are not DMs.
                channelsByCategories.set(
                    'Direct Messages',
                    channels.filter((channel) => !channel.data?.data?.server)
                );
            }
            setServer(server);
            setChannelsByCategories(channelsByCategories);
        },
        []
    );

    const createServer = useCallback(
        async (
            client: StreamChat,
            name: string,
            imageUrl: string,
            userIds: string[]
        ) => {
            const serverId = uuidv4();
            const members = withCurrentUser(client, userIds);

            const channelData = {
                name: 'welcome',
                members,
                data: {
                    image: imageUrl,
                    serverId: serverId,
                    server: name,
                    category: 'Text Channels',
                },
            };
            const messagingChannel = client.channel('messaging', uuidv4(), channelData);

            try {
                await messagingChannel.create();
                setRefreshKey((key) => key + 1);
            } catch (err) {
                console.error('[DiscordContext - createServer]', err);
            }
        },
        []
    );

    const createChannel = useCallback(
        async (
            client: StreamChat,
            name: string,
            category: string,
            userIds: string[]
        ) => {
            if (!client.userID) return;

            const channelData = {
                name: name,
                members: withCurrentUser(client, userIds),
                data: {
                    image: server?.image,
                    serverId: server?.id,
                    server: server?.name,
                    category: category,
                },
            };
            const channel = client.channel('messaging', uuidv4(), channelData);
            try {
                await channel.create();
                // Reload the channel list so the new channel shows up right away.
                await changeServer(server, client);
                setRefreshKey((key) => key + 1);
            } catch (err) {
                console.error('[DiscordContext - createChannel]', err);
            }
        },
        [server, changeServer]
    );

    /**
     * A voice channel is a Stream Video call. We tag it with the server's
     * name (in `custom`) so we can find all voice channels of a server later
     * with `videoClient.queryCalls`.
     */
    const createCall = useCallback(
        async (
            client: StreamVideoClient,
            server: DiscordServer,
            channelName: string,
            userIds: string[]
        ) => {
            const callId = uuidv4();
            const call = client.call('default', callId);
            const memberIds = Array.from(
                new Set([...userIds, ...(client.state.connectedUser ? [client.state.connectedUser.id] : [])])
            );

            try {
                await call.getOrCreate({
                    data: {
                        custom: {
                            serverId: server.id,
                            serverName: server.name,
                            callName: channelName,
                        },
                        members: memberIds.map((userId) => ({
                            user_id: userId,
                            role: 'call_member',
                        })),
                    },
                });
                setRefreshKey((key) => key + 1);
            } catch (err) {
                console.error('[DiscordContext - createCall]', err);
            }
        },
        []
    );

    const serverMemberIds = useMemo(() => {
        if (!server) return [];
        const ids = new Set<string>();
        for (const channels of channelsByCategories.values()) {
            for (const channel of channels) {
                for (const id of Object.keys(channel.state.members)) ids.add(id);
            }
        }
        return Array.from(ids);
    }, [server, channelsByCategories]);

    const store: DiscordState = {
        server,
        channelsByCategories,
        serverMemberIds,
        refreshKey,
        changeServer,
        createServer,
        createChannel,
        createCall,
    };

    return <DiscordContext.Provider value={store}>{children}</DiscordContext.Provider>;
};

/** Makes sure the person creating something is always a member of it. */
function withCurrentUser(client: StreamChat, userIds: string[]): string[] {
    return Array.from(new Set([...userIds, ...(client.userID ? [client.userID] : [])]));
}

export const useDiscordContext = () => useContext(DiscordContext);
