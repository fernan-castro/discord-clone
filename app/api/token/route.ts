import { auth } from "@clerk/nextjs/server";
import { StreamChat } from "stream-chat";

/**
 * Gives the signed-in user a Stream token (works for chat and video).
 *
 * The user id comes from Clerk's session on the server, never from the
 * request body, so nobody can ask for a token for someone else.
 */
export async function POST() {
    const { userId } = await auth();
    if (!userId) {
        return Response.json({ error: "Not signed in" }, { status: 401 });
    }

    const apiKey = process.env.STREAM_API_KEY;
    const apiSecret = process.env.STREAM_API_SECRET;
    if (!apiKey || !apiSecret) {
        console.error("[/api/token] STREAM_API_KEY or STREAM_API_SECRET is not set");
        return Response.json({ error: "Server is not configured" }, { status: 500 });
    }

    const serverClient = StreamChat.getInstance(apiKey, apiSecret);
    const token = serverClient.createToken(userId);

    return Response.json({ userId, token });
}
