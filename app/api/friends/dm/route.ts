import { createHash } from "node:crypto";
import { auth, clerkClient } from "@clerk/nextjs/server";
import { readFriends, streamServerClient } from "@/lib/server/friends";

/**
 * POST /api/friends/dm { userId }: opens (or creates) your DM with a friend.
 * Only works if you are friends. Returns the channel id; the browser then
 * opens it.
 */
export async function POST(request: Request) {
    const { userId: myId } = await auth();
    if (!myId) {
        return Response.json({ error: "Not signed in" }, { status: 401 });
    }

    const body = await request.json().catch(() => ({}));
    const friendId = String(body?.userId ?? "");
    if (!friendId || friendId === myId) {
        return Response.json({ error: "Missing user" }, { status: 400 });
    }

    const clerk = await clerkClient();
    const me = readFriends(await clerk.users.getUser(myId));
    if (!me.friends.includes(friendId)) {
        return Response.json({ error: "You can only message your friends." }, { status: 403 });
    }

    const client = streamServerClient();
    // Same two people = same channel id, so reopening a DM finds the old one.
    // (Hashed because two Clerk ids are longer than Stream's 64-character limit.)
    const pairHash = createHash("sha256").update([myId, friendId].sort().join(":")).digest("hex");
    const channelId = `dm-${pairHash.slice(0, 40)}`;
    const channel = client.channel("messaging", channelId, {
        members: [myId, friendId],
        created_by_id: myId,
        isDirectMessage: true,
    });

    try {
        await channel.create();
    } catch (err) {
        console.error("[/api/friends/dm]", err);
        return Response.json(
            { error: "Couldn't open the DM. Your friend may need to open Shear once first." },
            { status: 502 }
        );
    }

    return Response.json({ channelId });
}
