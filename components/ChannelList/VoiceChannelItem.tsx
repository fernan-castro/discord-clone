import { JSX } from 'react';
import {
    Call,
    StreamCall,
    hasAudio,
    useCallStateHooks,
} from '@stream-io/video-react-sdk';
import { useVoiceContext } from '@/contexts/voiceContext';
import { Mic, Speaker } from '@/components/icons';
import Avatar from '@/components/Avatar';

/** One voice channel in the sidebar, plus the people who are in it right now. */
export default function VoiceChannelItem({
    call,
    serverName,
}: {
    call: Call;
    serverName: string;
}): JSX.Element {
    const { call: activeCall, showCall, joinVoiceChannel } = useVoiceContext();
    const callName: string = call.state.custom?.callName ?? 'voice';
    const isConnected = activeCall?.cid === call.cid;
    const isViewing = isConnected && showCall;

    return (
        <div className="mx-2">
            <button
                type="button"
                className={`channel-row ${isViewing ? 'channel-row--active' : ''} ${
                    isConnected ? 'channel-row--connected' : ''
                }`}
                onClick={() => joinVoiceChannel(call.id, callName, serverName)}
                title={isConnected ? 'Open call' : `Join ${callName}`}
            >
                <Speaker className="h-5 w-5 shrink-0" />
                <span className="truncate">{callName}</span>
            </button>

            {/* The call you are in has live state (who is talking, who is muted).
                Other channels only know who is in them. */}
            {isConnected && activeCall ? (
                <StreamCall call={activeCall}>
                    <LiveParticipants />
                </StreamCall>
            ) : (
                <StreamCall call={call}>
                    <SessionParticipants />
                </StreamCall>
            )}
        </div>
    );
}

function LiveParticipants(): JSX.Element | null {
    const { useParticipants } = useCallStateHooks();
    const participants = useParticipants();

    if (participants.length === 0) return null;

    return (
        <ul className="mb-1 ml-7 space-y-0.5">
            {participants.map((participant) => (
                <li
                    key={participant.sessionId}
                    className="flex items-center gap-2 rounded px-1.5 py-1 text-sm text-shear-muted"
                >
                    <Avatar
                        name={participant.name || participant.userId}
                        image={participant.image}
                        size={22}
                        className={`ring-2 transition-shadow ${
                            participant.isSpeaking ? 'ring-shear-green' : 'ring-transparent'
                        }`}
                    />
                    <span className="truncate">{participant.name || participant.userId}</span>
                    {!hasAudio(participant) && (
                        <span className="muted-mic ml-auto h-4 w-4 shrink-0 text-shear-red">
                            <Mic className="h-4 w-4" />
                        </span>
                    )}
                </li>
            ))}
        </ul>
    );
}

function SessionParticipants(): JSX.Element | null {
    const { useCallSession } = useCallStateHooks();
    const session = useCallSession();

    const users = new Map<string, { name: string; image?: string }>();
    for (const participant of session?.participants ?? []) {
        users.set(participant.user.id, {
            name: participant.user.name || participant.user.id,
            image: participant.user.image,
        });
    }

    if (users.size === 0) return null;

    return (
        <ul className="mb-1 ml-7 space-y-0.5">
            {Array.from(users.entries()).map(([id, user]) => (
                <li
                    key={id}
                    className="flex items-center gap-2 rounded px-1.5 py-1 text-sm text-shear-muted"
                >
                    <Avatar name={user.name} image={user.image} size={22} />
                    <span className="truncate">{user.name}</span>
                </li>
            ))}
        </ul>
    );
}
