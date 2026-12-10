import 'server-only';
import { clerkClient } from '@clerk/nextjs/server';
import { StreamChat } from 'stream-chat';
import { displayNameFor } from '@/models/profile';
import type { FriendProfile, FriendsData } from '@/models/friends';

/**
 * Friend lists live in each user's Clerk *private* metadata, which only this
 * server can read or write (not the browser, not other users):
 *
 *   privateMetadata.friends = { friends: [...ids], incoming: [...ids], outgoing: [...ids] }
 */

type Clerk = Awaited<ReturnType<typeof clerkClient>>;
type ClerkUser = Awaited<ReturnType<Clerk['users']['getUser']>>;

const EMPTY: FriendsData = { friends: [], incoming: [], outgoing: [] };

export function readFriends(user: ClerkUser): FriendsData {
    const raw = user.privateMetadata?.friends as Partial<FriendsData> | undefined;
    const list = (value: unknown) =>
        Array.isArray(value) ? value.filter((id): id is string => typeof id === 'string') : [];
    return {
        friends: list(raw?.friends),
        incoming: list(raw?.incoming),
        outgoing: list(raw?.outgoing),
    };
}

export async function writeFriends(clerk: Clerk, userId: string, data: FriendsData) {
    await clerk.users.updateUserMetadata(userId, {
        privateMetadata: { friends: data },
    });
}

export function profileOf(user: ClerkUser): FriendProfile {
    const name = displayNameFor(user);
    return {
        id: user.id,
        name,
        username: user.username ?? undefined,
        image: user.hasImage
            ? user.imageUrl
            : `https://getstream.io/random_png/?id=${user.id}&name=${encodeURIComponent(name)}`,
    };
}

/** Clerk profiles for a list of user ids (missing / deleted users are skipped). */
export async function profilesFor(clerk: Clerk, ids: string[]): Promise<FriendProfile[]> {
    if (ids.length === 0) return [];
    const { data } = await clerk.users.getUserList({ userId: ids, limit: 500 });
    return data.map(profileOf);
}

export function withoutId(ids: string[], id: string): string[] {
    return ids.filter((other) => other !== id);
}

export function withId(ids: string[], id: string): string[] {
    return ids.includes(id) ? ids : [...ids, id];
}

export { EMPTY as EMPTY_FRIENDS };

export function streamServerClient(): StreamChat {
    const apiKey = process.env.STREAM_API_KEY;
    const apiSecret = process.env.STREAM_API_SECRET;
    if (!apiKey || !apiSecret) {
        throw new Error('STREAM_API_KEY or STREAM_API_SECRET is not set');
    }
    return StreamChat.getInstance(apiKey, apiSecret);
}

/**
 * Tells a user's open Shear tabs that their friend list changed, so the
 * Friends page updates right away. Fails quietly if they have never opened
 * Shear (they don't exist in Stream yet).
 */
export async function notifyFriendsChanged(userIds: string[]) {
    const client = streamServerClient();
    await Promise.all(
        userIds.map((id) =>
            client
                .sendUserCustomEvent(id, { type: 'friends.updated' })
                .catch((err) => console.warn('[friends] could not notify', id, err?.message))
        )
    );
}
