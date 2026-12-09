import { auth, clerkClient } from "@clerk/nextjs/server";
import { StreamChat } from "stream-chat";

/**
 * Creates the signed-in user in Stream the first time they use the app.
 *
 * Only ever touches the signed-in user: the id comes from Clerk's session
 * and the name / email from Clerk itself, not from the request body.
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
    const name =
        clerkUser.username ||
        clerkUser.primaryEmailAddress?.emailAddress ||
        "Unknown";

    const serverClient = StreamChat.getInstance(apiKey, apiSecret);
    await serverClient.upsertUser({
        id: userId,
        role: "user",
        name,
        image: `https://getstream.io/random_png/?id=${userId}&name=${encodeURIComponent(name)}`,
    });

    await clerk.users.updateUserMetadata(userId, {
        publicMetadata: { streamRegistered: true },
    });

    return Response.json({ userId, userName: name });
}
