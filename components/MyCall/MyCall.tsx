import { JSX, useState } from 'react';
import {
    Restricted,
    OwnCapability,
    SpeakingWhileMutedNotification,
    ToggleAudioPublishingButton,
    ToggleVideoPublishingButton,
    ReactionsButton,
    ScreenShareButton,
    CancelCallButton,
    CallingState,
    PaginatedGridLayout,
    SpeakerLayout,
    StreamCall,
    StreamTheme,
    useCallStateHooks,
} from '@stream-io/video-react-sdk';
import { useVoiceContext } from '@/contexts/voiceContext';
import { Grid, Speaker, Spotlight, Users } from '@/components/icons';

/** The big call view shown in the main area while you look at a voice channel. */
export default function MyCall(): JSX.Element | null {
    const { call, callName, leaveVoiceChannel } = useVoiceContext();

    if (!call) return null;

    return (
        <StreamCall call={call}>
            <CallView callName={callName ?? 'Voice Channel'} onLeave={leaveVoiceChannel} />
        </StreamCall>
    );
}

type Layout = 'grid' | 'speaker';

function CallView({
    callName,
    onLeave,
}: {
    callName: string;
    onLeave: () => void;
}): JSX.Element {
    const { useCallCallingState, useParticipants } = useCallStateHooks();
    const callingState = useCallCallingState();
    const participantCount = useParticipants().length;
    const [layout, setLayout] = useState<Layout>('grid');

    return (
        <StreamTheme className="shear-call flex h-full min-h-0 flex-col bg-shear-floating">
            <header className="flex h-12 shrink-0 items-center gap-2 border-b border-black/30 px-4 shadow-sm">
                <Speaker className="h-5 w-5 text-shear-muted" />
                <h2 className="font-semibold text-shear-strong">{callName}</h2>
                <span className="ml-2 flex items-center gap-1 text-xs text-shear-muted">
                    <Users className="h-4 w-4" />
                    {participantCount}
                </span>

                <div className="ml-auto flex items-center gap-1 rounded-md bg-black/30 p-1">
                    <LayoutButton
                        label="Grid"
                        active={layout === 'grid'}
                        onClick={() => setLayout('grid')}
                    >
                        <Grid className="h-4 w-4" />
                    </LayoutButton>
                    <LayoutButton
                        label="Speaker"
                        active={layout === 'speaker'}
                        onClick={() => setLayout('speaker')}
                    >
                        <Spotlight className="h-4 w-4" />
                    </LayoutButton>
                </div>
            </header>

            <div className="relative min-h-0 flex-1 overflow-hidden p-2 [container-type:size]">
                {callingState === CallingState.JOINED ? (
                    layout === 'grid' ? (
                        <PaginatedGridLayout />
                    ) : (
                        <SpeakerLayout participantsBarPosition="bottom" />
                    )
                ) : (
                    <ConnectingState callingState={callingState} />
                )}
            </div>

            {/* Outer div: centers the bar. Inner div: the bar itself (styled in
                globals.css). Same buttons as Stream's <CallControls />, minus recording. */}
            <div className="flex shrink-0 justify-center pt-2 pb-4">
                <div className="str-video__call-controls">
                    <Restricted requiredGrants={[OwnCapability.SEND_AUDIO]}>
                        <SpeakingWhileMutedNotification>
                            <ToggleAudioPublishingButton />
                        </SpeakingWhileMutedNotification>
                    </Restricted>
                    <Restricted requiredGrants={[OwnCapability.SEND_VIDEO]}>
                        <ToggleVideoPublishingButton />
                    </Restricted>
                    <Restricted requiredGrants={[OwnCapability.CREATE_REACTION]}>
                        <ReactionsButton />
                    </Restricted>
                    <Restricted requiredGrants={[OwnCapability.SCREENSHARE]}>
                        <ScreenShareButton />
                    </Restricted>
                    <CancelCallButton onLeave={onLeave} />
                </div>
            </div>
        </StreamTheme>
    );
}

function LayoutButton({
    label,
    active,
    onClick,
    children,
}: {
    label: string;
    active: boolean;
    onClick: () => void;
    children: React.ReactNode;
}): JSX.Element {
    return (
        <button
            type="button"
            title={label}
            aria-label={`${label} layout`}
            aria-pressed={active}
            onClick={onClick}
            className={`flex h-7 items-center gap-1 rounded px-2 text-xs font-medium transition-colors ${
                active
                    ? 'bg-shear-accent text-white'
                    : 'text-shear-muted hover:bg-white/10 hover:text-shear-strong'
            }`}
        >
            {children}
            <span className="hidden sm:inline">{label}</span>
        </button>
    );
}

function ConnectingState({ callingState }: { callingState: CallingState }): JSX.Element {
    const label =
        callingState === CallingState.RECONNECTING || callingState === CallingState.MIGRATING
            ? 'Reconnecting…'
            : callingState === CallingState.OFFLINE
              ? 'You are offline'
              : callingState === CallingState.RECONNECTING_FAILED
                ? 'Connection lost. Leave and join the channel again.'
                : 'Connecting…';

    return (
        <div className="flex h-full flex-col items-center justify-center gap-4 text-shear-muted">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-shear-accent border-t-transparent" />
            <p className="text-sm font-medium">{label}</p>
        </div>
    );
}
