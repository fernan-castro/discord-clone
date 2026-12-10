import { auth, clerkClient } from "@clerk/nextjs/server";
import type { FriendAction, FriendsResponse } from "@/models/friends";
import {
    notifyFriendsChanged,
    profilesFor,
    readFriends,
    withId,
    withoutId,
    writeFriends,
} from "@/lib/server/friends";

/** GET /api/friends: your friends and pending requests, with names and pictures. */
export async function GET() {
    const { userId } = await auth();
    if (!userId) {
        return Response.json({ error: "Not signed in" }, { status: 401 });
    }

    const clerk = await clerkClient();
    const data = readFriends(await clerk.users.getUser(userId));
    const profiles = await profilesFor(clerk, [...data.friends, ...data.incoming, ...data.outgoing]);
    const byId = new Map(profiles.map((profile) => [profile.id, profile]));
    const pick = (ids: string[]) => ids.flatMap((id) => byId.get(id) ?? []);

    const response: FriendsResponse = {
        friends: pick(data.friends),
        incoming: pick(data.incoming),
        outgoing: pick(data.outgoing),
    };
    return Response.json(response);
}

/**
 * POST /api/friends: change a friendship.
 *   { action: "request", username }  send a request (by @username)
 *   { action: "accept" | "decline", userId }  answer a request you received
 *   { action: "cancel", userId }  take back a request you sent
 *   { action: "remove", userId }  unfriend
 * Always updates both people, then tells both their friend list changed.
 */
export async function POST(request: Request) {
    const { userId } = await auth();
    if (!userId) {
        return Response.json({ error: "Not signed in" }, { status: 401 });
    }
    const myId: string = userId;

    let body: FriendAction;
    try {
        body = await request.json();
    } catch {
        return Response.json({ error: "Invalid request" }, { status: 400 });
    }

    const clerk = await clerkClient();

    // Find the other person
    let otherId: string;
    if (body.action === "request") {
        const username = String(body.username ?? "").trim().replace(/^@/, "").toLowerCase();
        if (!username) {
            return Response.json({ error: "Enter a username." }, { status: 400 });
        }
        const { data } = await clerk.users.getUserList({ username: [username], limit: 1 });
        if (data.length === 0) {
            return Response.json(
                { error: "Hm, that didn't work. Double check that the username is correct." },
                { status: 404 }
            );
        }
        otherId = data[0].id;
    } else if (["accept", "decline", "cancel", "remove"].includes(body.action)) {
        otherId = String(body.userId ?? "");
        if (!otherId) {
            return Response.json({ error: "Missing user" }, { status: 400 });
        }
    } else {
        return Response.json({ error: "Unknown action" }, { status: 400 });
    }

    if (otherId === myId) {
        return Response.json({ error: "You can't add yourself as a friend." }, { status: 400 });
    }

    const [meUser, otherUser] = await Promise.all([
        clerk.users.getUser(myId),
        clerk.users.getUser(otherId).catch(() => null),
    ]);
    if (!otherUser) {
        return Response.json({ error: "That user doesn't exist anymore." }, { status: 404 });
    }

    const me = readFriends(meUser);
    const other = readFriends(otherUser);
    let message = "";

    switch (body.action) {
        case "request": {
            if (me.friends.includes(otherId)) {
                return Response.json({ error: "You're already friends with that user!" }, { status: 409 });
            }
            if (me.outgoing.includes(otherId)) {
                return Response.json({ error: "You already sent them a friend request." }, { status: 409 });
            }
            if (me.incoming.includes(otherId)) {
                // They already asked you: just become friends
                befriend();
                message = `You are now friends with @${otherUser.username}!`;
            } else {
                me.outgoing = withId(me.outgoing, otherId);
                other.incoming = withId(other.incoming, myId);
                message = `Success! Your friend request to @${otherUser.username} was sent.`;
            }
            break;
        }
        case "accept": {
            if (!me.incoming.includes(otherId)) {
                return Response.json({ error: "That friend request doesn't exist anymore." }, { status: 404 });
            }
            befriend();
            break;
        }
        case "decline":
        case "cancel":
        case "remove": {
            me.incoming = withoutId(me.incoming, otherId);
            me.outgoing = withoutId(me.outgoing, otherId);
            me.friends = withoutId(me.friends, otherId);
            other.incoming = withoutId(other.incoming, myId);
            other.outgoing = withoutId(other.outgoing, myId);
            other.friends = withoutId(other.friends, myId);
            break;
        }
    }

    await Promise.all([writeFriends(clerk, myId, me), writeFriends(clerk, otherId, other)]);
    await notifyFriendsChanged([myId, otherId]);

    return Response.json({ ok: true, message });

    function befriend() {
        me.incoming = withoutId(me.incoming, otherId);
        me.outgoing = withoutId(me.outgoing, otherId);
        me.friends = withId(me.friends, otherId);
        other.incoming = withoutId(other.incoming, myId);
        other.outgoing = withoutId(other.outgoing, myId);
        other.friends = withId(other.friends, myId);
    }
}
