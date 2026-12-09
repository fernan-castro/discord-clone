import { JSX } from "react";
import { CallingState, useCallStateHooks } from "@stream-io/video-react-sdk";
import { useVoiceContext } from "@/contexts/voiceContext";
import { PhoneHangUp, Signal, VideoCamera } from "@/components/icons";

/**
 * "Voice Connected" box above the user panel, shown while you are in a voice
 * channel. Lets you jump back to the call, turn the camera on or hang up.
 */
export default function VoiceStatusPanel(): JSX.Element {
    const { callName, serverName, setShowCall, leaveVoiceChannel } = useVoiceContext();
    const { useCallCallingState, useCameraState } = useCallStateHooks();
    const callingState = useCallCallingState();
    const { camera, isMute: cameraOff } = useCameraState();

    const connected = callingState === CallingState.JOINED;
    const status = connected
        ? "Voice Connected"
        : callingState === CallingState.RECONNECTING
          ? "Reconnecting…"
          : "Connecting…";

    return (
        <div className="border-b border-shear-border/50 px-2 py-2">
            <div className="flex items-center gap-1">
                <button
                    type="button"
                    className="min-w-0 flex-1 rounded px-1 py-0.5 text-left hover:bg-shear-active/60"
                    onClick={() => setShowCall(true)}
                    title="Open call"
                >
                    <span
                        className={`flex items-center gap-1 text-sm font-semibold ${
                            connected ? "text-shear-green" : "text-shear-yellow"
                        }`}
                    >
                        <Signal className="h-4 w-4" />
                        {status}
                    </span>
                    <span className="block truncate text-xs text-shear-muted">
                        {callName}
                        {serverName ? ` / ${serverName}` : ""}
                    </span>
                </button>

                <button
                    type="button"
                    className={`icon-btn ${!cameraOff ? "bg-shear-green/20 text-shear-green" : ""}`}
                    onClick={() => camera.toggle().catch((err) => console.error(err))}
                    title={cameraOff ? "Turn on camera" : "Turn off camera"}
                    aria-label={cameraOff ? "Turn on camera" : "Turn off camera"}
                    aria-pressed={!cameraOff}
                >
                    <VideoCamera className="h-5 w-5" />
                </button>
                <button
                    type="button"
                    className="icon-btn hover:bg-shear-red hover:text-white"
                    onClick={leaveVoiceChannel}
                    title="Disconnect"
                    aria-label="Disconnect"
                >
                    <PhoneHangUp className="h-5 w-5" />
                </button>
            </div>
        </div>
    );
}
