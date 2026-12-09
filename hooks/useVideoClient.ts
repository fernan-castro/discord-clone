import { useEffect, useState } from 'react';
import { StreamVideoClient } from '@stream-io/video-react-sdk';

export type UseVideoClientOptions = {
    apiKey: string;
    user: { id: string; name?: string; image?: string };
    token: string;
};

/**
 * Creates a Stream Video client for the signed-in user.
 * Stream Chat and Stream Video share the same API key and user token,
 * so this uses exactly the same credentials as `useClient`.
 */
export const useVideoClient = ({
    apiKey,
    user,
    token,
}: UseVideoClientOptions): StreamVideoClient | undefined => {
    const [videoClient, setVideoClient] = useState<StreamVideoClient>();

    useEffect(() => {
        const client = new StreamVideoClient(apiKey);
        let interrupted = false;

        const connection = client
            .connectUser(user, token)
            .then(() => {
                if (!interrupted) setVideoClient(client);
            })
            .catch((err) => console.error('[useVideoClient]', err));

        return () => {
            interrupted = true;
            setVideoClient(undefined);
            connection
                .then(() => client.disconnectUser())
                .catch((err) => console.error(err));
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [apiKey, user.id, token]);

    return videoClient;
};
