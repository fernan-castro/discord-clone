// Tells TypeScript about the extra fields Shear stores on Stream Chat channels.
// See: https://getstream.io/chat/docs/sdk/react/guides/typescript_and_custom_data_types/
import 'stream-chat';

declare module 'stream-chat' {
    interface CustomChannelData {
        name?: string;
        image?: string;
        /** Server info. A "server" is all channels that share the same `data.server`. */
        data?: {
            server?: string;
            serverId?: string;
            category?: string;
            image?: string;
        };
    }
}
