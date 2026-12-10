import { useClerk } from "@clerk/nextjs";
import { JSX, useEffect, useRef, useState } from "react";
import { StreamCall, useCallStateHooks } from "@stream-io/video-react-sdk";
import { Settings, Leave, Mic, Pen, Speaker } from "@/components/icons";
import { useChatContext } from "stream-chat-react";
import { useVoiceContext } from "@/contexts/voiceContext";
import Avatar from "@/components/Avatar";
import ChannelListMenuRow from "../TopBar/ChannelListMenuRow";
import VoiceStatusPanel from "./VoiceStatusPanel";
import SettingsPage, { SettingsSection } from "@/components/Settings/SettingsPage";

export default function ChannelListBottomBar(): JSX.Element {
    const { client } = useChatContext();
    const { call } = useVoiceContext();
    const [menuOpen, setMenuOpen] = useState(false);
    const [settingsOpen, setSettingsOpen] = useState<SettingsSection | null>(null);
    const menuRef = useRef<HTMLDivElement>(null);
    const { signOut } = useClerk();

    // Re-render when your own profile changes (e.g. after Edit Profile)
    const [, setVersion] = useState(0);
    useEffect(() => {
        const subscription = client.on("user.updated", (event) => {
            if (event.user?.id === client.userID) setVersion((version) => version + 1);
        });
        return () => subscription.unsubscribe();
    }, [client]);

    const displayName = client.user?.name || client.user?.username || client.user?.id;
    const username = client.user?.username;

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
                            name={displayName}
                            image={client.user?.image as string | undefined}
                            size={32}
                        />
                    </div>
                    <p className="flex min-w-0 flex-col leading-tight">
                        <span className="truncate text-sm font-medium text-shear-strong">
                            {displayName}
                        </span>
                        <span className="truncate text-xs text-shear-muted">
                            {username ? `@${username}` : client.user?.online ? "Online" : "Offline"}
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
                <button
                    type="button"
                    className="icon-btn"
                    title="User settings"
                    aria-label="User settings"
                    onClick={() => setSettingsOpen("profile")}
                >
                    <Settings className="h-5 w-5" />
                </button>

                {menuOpen && (
                    <div className="absolute right-2 bottom-full left-2 z-20 mb-2 rounded-md bg-shear-floating p-1.5 shadow-2xl">
                        <div className="flex items-center gap-3 px-2 pt-2 pb-3">
                            <Avatar
                                name={displayName}
                                image={client.user?.image as string | undefined}
                                size={40}
                            />
                            <p className="min-w-0 leading-tight">
                                <span className="block truncate font-semibold text-shear-strong">
                                    {displayName}
                                </span>
                                {username && (
                                    <span className="block truncate text-sm text-shear-muted">
                                        @{username}
                                    </span>
                                )}
                            </p>
                        </div>
                        <span className="mx-1 mb-1 block h-px bg-shear-border/60" />
                        <button
                            type="button"
                            className="block w-full"
                            onClick={() => {
                                setMenuOpen(false);
                                setSettingsOpen("profile");
                            }}
                        >
                            <ChannelListMenuRow
                                name="Edit Profile"
                                icon={<Pen className="h-[18px] w-[18px]" />}
                            />
                        </button>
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

            {settingsOpen && (
                <SettingsPage initialSection={settingsOpen} onClose={() => setSettingsOpen(null)} />
            )}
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
