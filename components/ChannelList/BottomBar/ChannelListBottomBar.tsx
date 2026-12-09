import { useClerk } from "@clerk/nextjs";
import { JSX, useEffect, useRef, useState } from "react";
import { StreamCall, useCallStateHooks } from "@stream-io/video-react-sdk";
import { Settings, Leave, Mic, Speaker } from "@/components/icons";
import { useChatContext } from "stream-chat-react";
import { useVoiceContext } from "@/contexts/voiceContext";
import Avatar from "@/components/Avatar";
import ChannelListMenuRow from "../TopBar/ChannelListMenuRow";
import VoiceStatusPanel from "./VoiceStatusPanel";

export default function ChannelListBottomBar(): JSX.Element {
    const { client } = useChatContext();
    const { call } = useVoiceContext();
    const [menuOpen, setMenuOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);
    const { signOut } = useClerk();

    // Close the menu when clicking anywhere else
    useEffect(() => {
        if (!menuOpen) return;
        const onClick = (event: MouseEvent) => {
            if (!menuRef.current?.contains(event.target as Node)) setMenuOpen(false);
        };
        document.addEventListener("mousedown", onClick);
        return () => document.removeEventListener("mousedown", onClick);
    }, [menuOpen]);

    return (
        <div className="mt-auto w-full shrink-0 bg-shear-panel">
            {call && (
                <StreamCall call={call}>
                    <VoiceStatusPanel />
                </StreamCall>
            )}

            <div className="relative flex h-[52px] items-center gap-1 px-2" ref={menuRef}>
                <button
                    type="button"
                    className="flex min-w-0 flex-1 items-center gap-2 rounded-md py-1 pr-2 pl-0.5 text-left transition-colors hover:bg-shear-active"
                    onClick={() => setMenuOpen((currentValue) => !currentValue)}
                    aria-expanded={menuOpen}
                >
                    <div className={`relative shrink-0 ${client.user?.online ? "online-icon" : ""}`}>
                        <Avatar
                            name={client.user?.name || client.user?.id}
                            image={client.user?.image as string | undefined}
                            size={32}
                        />
                    </div>
                    <p className="flex min-w-0 flex-col leading-tight">
                        <span className="truncate text-sm font-medium text-shear-strong">
                            {client.user?.name}
                        </span>
                        <span className="truncate text-xs text-shear-muted">
                            {client.user?.online ? "Online" : "Offline"}
                        </span>
                    </p>
                </button>

                {call ? (
                    <StreamCall call={call}>
                        <InCallMicButton />
                    </StreamCall>
                ) : (
                    <IdleMicButton />
                )}
                <DeafenButton />
                <button type="button" className="icon-btn" title="User settings" aria-label="User settings">
                    <Settings className="h-5 w-5" />
                </button>

                {menuOpen && (
                    <div className="absolute bottom-full left-2 z-20 mb-2 w-56 rounded-md bg-shear-floating p-1.5 shadow-2xl">
                        <button type="button" className="block w-full" onClick={() => signOut()}>
                            <ChannelListMenuRow
                                name="Sign Out"
                                icon={<Leave className="h-[18px] w-[18px]" />}
                                bottomBorder={false}
                                red
                            />
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}

function MicButton({ muted, onClick }: { muted: boolean; onClick: () => void }): JSX.Element {
    return (
        <button
            type="button"
            className={`icon-btn ${muted ? "text-shear-red" : ""}`}
            onClick={onClick}
            title={muted ? "Unmute" : "Mute"}
            aria-label={muted ? "Unmute" : "Mute"}
            aria-pressed={muted}
        >
            <span className={`h-5 w-5 ${muted ? "inactive-icon" : ""}`}>
                <Mic className="h-5 w-5" />
            </span>
        </button>
    );
}

/** Mic button while not in a call: remembers your choice for the next call. */
function IdleMicButton(): JSX.Element {
    const { micMuted, setMicMuted, deafened } = useVoiceContext();
    return <MicButton muted={micMuted || deafened} onClick={() => setMicMuted(!(micMuted || deafened))} />;
}

/** Mic button while in a call: shows and changes the real microphone state. */
function InCallMicButton(): JSX.Element {
    const { setMicMuted } = useVoiceContext();
    const { useMicrophoneState } = useCallStateHooks();
    const { isMute } = useMicrophoneState();
    return <MicButton muted={isMute} onClick={() => setMicMuted(!isMute)} />;
}

function DeafenButton(): JSX.Element {
    const { deafened, toggleDeafened } = useVoiceContext();
    return (
        <button
            type="button"
            className={`icon-btn ${deafened ? "text-shear-red" : ""}`}
            onClick={toggleDeafened}
            title={deafened ? "Undeafen" : "Deafen"}
            aria-label={deafened ? "Undeafen" : "Deafen"}
            aria-pressed={deafened}
        >
            <span className={`h-5 w-5 ${deafened ? "inactive-icon" : ""}`}>
                <Speaker className="h-5 w-5" />
            </span>
        </button>
    );
}
