import 'server-only';
import { StreamChat } from 'stream-chat';
import { StreamClient } from '@stream-io/node-sdk';

function credentials() {
    const apiKey = process.env.STREAM_API_KEY;
    const apiSecret = process.env.STREAM_API_SECRET;
    if (!apiKey || !apiSecret) {
        throw new Error('STREAM_API_KEY or STREAM_API_SECRET is not set');
    }
    return { apiKey, apiSecret };
}

/** Stream Chat with the secret key: can act on any user's channels. */
export function streamServerClient(): StreamChat {
    const { apiKey, apiSecret } = credentials();
    return StreamChat.getInstance(apiKey, apiSecret);
}

let videoClient: StreamClient | undefined;

/** Stream Video with the secret key (official server SDK): manages calls / voice channels. */
export function videoServerClient(): StreamClient['video'] {
    const { apiKey, apiSecret } = credentials();
    videoClient ??= new StreamClient(apiKey, apiSecret);
    return videoClient.video;
}
