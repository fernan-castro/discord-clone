import { auth, clerkClient } from "@clerk/nextjs/server";
import { StreamChat } from "stream-chat";
import { displayNameFor } from "@/models/profile";

/**
 * Copies the signed-in user's profile from Clerk to Stream: display name,
 * username and picture. Called every time the app starts and after the
 * profile is edited, so Stream always matches Clerk.
 *
 * Only ever touches the signed-in user: the id comes from Clerk's session
 * and the profile from Clerk itself, never from the request body. The
 * email is never sent to Stream, so other users can't see it.
 */
export async function POST() {
    const { userId } = await auth();
    if (!userId) {
        return Response.json({ error: "Not signed in" }, { status: 401 });
    }

    const apiKey = process.env.STREAM_API_KEY;
    const apiSecret = process.env.STREAM_API_SECRET;
    if (!apiKey || !apiSecret) {
        console.error("[/api/register-user] STREAM_API_KEY or STREAM_API_SECRET is not set");
        return Response.json({ error: "Server is not configured" }, { status: 500 });
    }

    const clerk = await clerkClient();
    const clerkUser = await clerk.users.getUser(userId);

    if (!clerkUser.username) {
        return Response.json({ error: "Choose a username first" }, { status: 409 });
    }

    const name = displayNameFor(clerkUser);
    // Google profile picture or uploaded image; otherwise a generated one.
    const image = clerkUser.hasImage
        ? clerkUser.imageUrl
        : `https://getstream.io/random_png/?id=${userId}&name=${encodeURIComponent(name)}`;

    const serverClient = StreamChat.getInstance(apiKey, apiSecret);
    await serverClient.upsertUser({
        id: userId,
        role: "user",
        name,
        username: clerkUser.username,
        image,
    });

    if (!clerkUser.publicMetadata?.streamRegistered) {
        await clerk.users.updateUserMetadata(userId, {
            publicMetadata: { streamRegistered: true },
        });
    }

    return Response.json({ userId, name, username: clerkUser.username, image });
}
