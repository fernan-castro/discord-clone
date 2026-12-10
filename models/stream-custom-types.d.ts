// Tells TypeScript about the extra fields Shear stores on Stream Chat channels.
// See: https://getstream.io/chat/docs/sdk/react/guides/typescript_and_custom_data_types/
import 'stream-chat';

declare module 'stream-chat' {
    /** Custom events Shear's server sends (see lib/server/friends.ts) */
    interface CustomEventTypes {
        'friends.updated': true;
    }

    interface CustomUserData {
        /** Unique @username from Clerk. `name` is the display name. */
        username?: string;
    }

    interface CustomChannelData {
        name?: string;
        image?: string;
        /** True for 1-on-1 DMs opened from the Friends page */
        isDirectMessage?: boolean;
        /** Server info. A "server" is all channels that share the same `data.server`. */
        data?: {
            server?: string;
            serverId?: string;
            category?: string;
            image?: string;
        };
    }
}
