import { auth, clerkClient } from "@clerk/nextjs/server";
import { readFriends } from "@/lib/server/friends";
import { streamServerClient, videoServerClient } from "@/lib/server/stream";

/**
 * POST /api/servers/invite { serverName, userIds }
 *
 * Adds friends to a server. A "server" in Shear is every channel that has the
 * same `data.server` name, plus the voice channels (calls) tagged with that
 * server name, so inviting someone = adding them to all of those.
 *
 * Runs on the server with the secret key because regular users aren't allowed
 * to add members to channels or calls they didn't create.
 */
export async function POST(request: Request) {
    const { userId } = await auth();
    if (!userId) {
        return Response.json({ error: "Not signed in" }, { status: 401 });
    }

    const body = await request.json().catch(() => ({}));
    const serverName = String(body?.serverName ?? "").trim();
    const requested: string[] = Array.isArray(body?.userIds)
        ? body.userIds.filter((id: unknown): id is string => typeof id === "string")
        : [];
    if (!serverName || requested.length === 0) {
        return Response.json({ error: "Missing server or users" }, { status: 400 });
    }

    // You can only invite your friends
    const clerk = await clerkClient();
    const { friends } = readFriends(await clerk.users.getUser(userId));
    const userIds = requested.filter((id) => friends.includes(id));
    if (userIds.length === 0) {
        return Response.json({ error: "You can only invite your friends." }, { status: 403 });
    }

    // The server's text channels, as seen by the inviter (they must be in it)
    const chat = streamServerClient();
    const channels = (
        await chat.queryChannels(
            { type: "messaging", members: { $in: [userId] } },
            {},
            { limit: 100, state: false, watch: false }
        )
    ).filter((channel) => channel.data?.data?.server === serverName);

    if (channels.length === 0) {
        return Response.json({ error: "You're not in that server." }, { status: 403 });
    }

    try {
        // 1. Text channels
        await Promise.all(channels.map((channel) => channel.addMembers(userIds)));

        // 2. Voice channels (Stream Video calls tagged with this server)
        const video = videoServerClient();
        const { calls } = await video.queryCalls({
            filter_conditions: { "custom.serverName": serverName },
            limit: 100,
        });
        await Promise.all(
            calls.map(({ call }) =>
                video.call(call.type, call.id).updateCallMembers({
                    update_members: userIds.map((id) => ({ user_id: id, role: "call_member" })),
                })
            )
        );
    } catch (err) {
        console.error("[/api/servers/invite]", err);
        return Response.json(
            { error: "Couldn't add them to every channel. Your friend may need to open Shear once first." },
            { status: 502 }
        );
    }

    return Response.json({ invited: userIds });
}
