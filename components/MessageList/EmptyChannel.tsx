import { JSX } from "react";
import { ChatBubble } from "@/components/icons";

/** Shown in the main area when no text channel is selected yet. */
export default function EmptyChannel(): JSX.Element {
    return (
        <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-shear-main p-8 text-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-shear-sidebar text-shear-muted">
                <ChatBubble className="h-10 w-10" />
            </div>
            <h2 className="text-xl font-semibold text-shear-strong">Nothing selected yet</h2>
            <p className="max-w-sm text-sm text-shear-muted">
                Pick a text channel on the left to start chatting, or join a voice channel
                to talk with your friends.
            </p>
        </div>
    );
}
