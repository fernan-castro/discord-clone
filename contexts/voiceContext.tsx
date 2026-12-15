'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Call, CallingState, useStreamVideoClient } from '@stream-io/video-react-sdk';
import { microphoneConstraints } from '@/lib/devicePreferences';
import { playSound } from '@/lib/sounds';

type VoiceState = {
    /** The call you are connected to (or connecting to). */
    call?: Call;
    /** Name of the voice channel you are connected to. */
    callName?: string;
    /** Name of the server the voice channel belongs to. */
    serverName?: string;
    /** True while the main area shows the call instead of a text channel. */
    showCall: boolean;
    setShowCall: (show: boolean) => void;
    /**
     * "Mute" chosen while not in a call. When you join a voice channel
     * your microphone starts off if this is true.
     */
    micMuted: boolean;
    /** Mute / unmute. Applies to the current call too, if you are in one. */
    setMicMuted: (muted: boolean) => void;
    /** Headphones off: you hear nobody (and your mic is muted, like on Discord). */
    deafened: boolean;
    toggleDeafened: () => void;
    joinVoiceChannel: (callId: string, callName: string, serverName?: string) => void;
    leaveVoiceChannel: () => void;
};

const VoiceContext = createContext<VoiceState>({
    showCall: false,
    setShowCall: () => {},
    micMuted: false,
    setMicMuted: () => {},
    deafened: false,
    toggleDeafened: () => {},
    joinVoiceChannel: () => {},
    leaveVoiceChannel: () => {},
});

type ActiveChannel = { callId: string; callName: string; serverName?: string };

/**
 * Owns the voice connection. It is mounted once (in MyChat), so you stay in
 * a voice channel while you click around text channels and servers.
 */
export function VoiceContextProvider({ children }: { children: React.ReactNode }) {
    const videoClient = useStreamVideoClient();
    const [active, setActive] = useState<ActiveChannel>();
    const [call, setCall] = useState<Call>();
    const [showCall, setShowCall] = useState(false);
    const [micMuted, setMicMutedState] = useState(false);
    const [deafened, setDeafened] = useState(false);

    // Refs so the join effect can read the latest values without re-running.
    const micMutedRef = useRef(micMuted);
    const deafenedRef = useRef(deafened);
    useEffect(() => {
        micMutedRef.current = micMuted;
        deafenedRef.current = deafened;
    }, [micMuted, deafened]);

    useEffect(() => {
        if (!videoClient || !active) return;

        const newCall = videoClient.call('default', active.callId);
        // Set when this effect is cleaned up (you left, switched channel, or
        // React re-ran the effect), so a late result is ignored.
        let cancelled = false;
        const unsubscribers: Array<() => void> = [];
        // True once connected, so leaving plays the leave sound even if the
        // call's own hang-up button already left the call.
        let joined = false;

        const join = async () => {
            // Like Discord: join with the camera off. It can be turned on
            // from the call controls.
            await newCall.camera.disable();
            // Noise suppression / echo cancellation from Settings > Voice & Video.
            // (Your chosen mic, camera and speakers are applied by Stream itself.)
            newCall.microphone.setDefaultConstraints(microphoneConstraints());
            if (micMutedRef.current || deafenedRef.current) {
                await newCall.microphone.disable();
            }
            if (cancelled) return;
            // Shows the "Connecting…" view and the Voice Connected panel
            setCall(newCall);
            await newCall.join();
            if (deafenedRef.current) {
                newCall.speaker.setVolume(0);
            }
            if (cancelled) return;
            joined = true;
            playSound('join');

            // Someone else joins or leaves: compare who is in the call now
            // with who was there before.
            let present = new Set(newCall.state.participants.map((p) => p.sessionId));
            const participantsSub = newCall.state.participants$.subscribe((participants) => {
                const now = new Set(participants.map((p) => p.sessionId));
                const joined = participants.some((p) => !p.isLocalParticipant && !present.has(p.sessionId));
                const left = [...present].some((id) => !now.has(id));
                present = now;
                if (joined) playSound('userJoin');
                else if (left) playSound('userLeave');
            });
            unsubscribers.push(() => participantsSub.unsubscribe());

            // The mute button inside the call view talks to Stream directly:
            // keep our state in step and play the sound for it too.
            const micSub = newCall.microphone.state.status$.subscribe((status) => {
                if (deafenedRef.current) return;
                if (status === 'disabled' && !micMutedRef.current) {
                    micMutedRef.current = true;
                    setMicMutedState(true);
                    playSound('mute');
                } else if (status === 'enabled' && micMutedRef.current) {
                    micMutedRef.current = false;
                    setMicMutedState(false);
                    playSound('unmute');
                }
            });
            unsubscribers.push(() => micSub.unsubscribe());
        };

        join().catch((err) => {
            if (cancelled) return;
            console.error('[Voice] Failed to join call', err);
            setActive(undefined);
            setShowCall(false);
        });

        return () => {
            cancelled = true;
            unsubscribers.forEach((unsubscribe) => unsubscribe());
            setCall(undefined);
            if (joined) playSound('leave');
            if (newCall.state.callingState !== CallingState.LEFT) {
                newCall.leave().catch((err) => console.error('[Voice] Failed to leave call', err));
            }
        };
    }, [videoClient, active]);

    const joinVoiceChannel = useCallback(
        (callId: string, callName: string, serverName?: string) => {
            setActive((current) =>
                current?.callId === callId ? current : { callId, callName, serverName }
            );
            setShowCall(true);
        },
        []
    );

    const leaveVoiceChannel = useCallback(() => {
        setActive(undefined);
        setShowCall(false);
    }, []);

    const setMicMuted = useCallback((next: boolean) => {
        if (next === micMutedRef.current && !(!next && deafened)) return;
        // Update the ref now so the call's mic listener doesn't play it twice
        micMutedRef.current = next;
        setMicMutedState(next);
        if (!next && deafened) {
            deafenedRef.current = false;
            playSound('undeafen');
        } else {
            playSound(next ? 'mute' : 'unmute');
        }
        if (call) {
            (next ? call.microphone.disable() : call.microphone.enable()).catch((err) =>
                console.error(err)
            );
        }
        // Unmuting while deafened also undeafens (Discord does the same).
        if (!next && deafened) {
            setDeafened(false);
            call?.speaker.setVolume(1);
        }
    }, [call, deafened]);

    const toggleDeafened = useCallback(() => {
        const next = !deafened;
        deafenedRef.current = next;
        setDeafened(next);
        playSound(next ? 'deafen' : 'undeafen');
        if (call) {
            call.speaker.setVolume(next ? 0 : 1);
            if (next) {
                call.microphone.disable().catch((err) => console.error(err));
            } else if (!micMuted) {
                call.microphone.enable().catch((err) => console.error(err));
            }
        }
    }, [call, deafened, micMuted]);

    return (
        <VoiceContext.Provider
            value={{
                call,
                callName: active?.callName,
                serverName: active?.serverName,
                showCall: showCall && !!call,
                setShowCall,
                micMuted,
                setMicMuted,
                deafened,
                toggleDeafened,
                joinVoiceChannel,
                leaveVoiceChannel,
            }}
        >
            {children}
        </VoiceContext.Provider>
    );
}

export const useVoiceContext = () => useContext(VoiceContext);
