import { useEffect, useState } from 'react';
import { Call, useStreamVideoClient } from '@stream-io/video-react-sdk';
import { useDiscordContext } from '@/contexts/discordContext';

/**
 * Loads the voice channels (Stream Video calls) that belong to a server.
 * Calls are tagged with `custom.serverName` when they are created
 * (see `createCall` in discordContext).
 */
export function useVoiceChannels(serverName: string | undefined): Call[] {
    const videoClient = useStreamVideoClient();
    const { refreshKey } = useDiscordContext();
    const [result, setResult] = useState<{ serverName: string; calls: Call[] }>();
    // Goes up when a voice channel is created or deleted anywhere you're a member
    const [liveVersion, setLiveVersion] = useState(0);

    useEffect(() => {
        if (!videoClient) return;
        const bump = () => setLiveVersion((version) => version + 1);
        const offCreated = videoClient.on('call.created', bump);
        const offDeleted = videoClient.on('call.deleted', bump);
        return () => {
            offCreated();
            offDeleted();
        };
    }, [videoClient]);

    useEffect(() => {
        if (!videoClient || !serverName) return;

        let cancelled = false;
        videoClient
            .queryCalls({
                filter_conditions: { 'custom.serverName': serverName },
                sort: [{ field: 'created_at', direction: 1 }],
                // watch = get live updates, e.g. who is currently in the channel
                watch: true,
            })
            .then(({ calls }) => {
                if (!cancelled) setResult({ serverName, calls });
            })
            .catch((err) => console.error('[useVoiceChannels]', err));

        return () => {
            cancelled = true;
        };
    }, [videoClient, serverName, refreshKey, liveVersion]);

    return result && result.serverName === serverName ? result.calls : [];
}
