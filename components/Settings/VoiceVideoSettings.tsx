import { JSX, useCallback, useEffect, useRef, useState } from 'react';
import { useVoiceContext } from '@/contexts/voiceContext';
import {
    DeviceKind,
    getPreferredDevice,
    getVoiceOptions,
    microphoneConstraints,
    setPreferredDevice,
    setVoiceOptions,
    VoiceOptions,
} from '@/lib/devicePreferences';

type DeviceLists = Record<'audioinput' | 'audiooutput' | 'videoinput', MediaDeviceInfo[]>;

const EMPTY_LISTS: DeviceLists = { audioinput: [], audiooutput: [], videoinput: [] };

/** Can this browser send sound to a chosen speaker? (Chrome / Edge yes, Safari / Firefox mostly no) */
const canPickSpeaker =
    typeof window !== 'undefined' && 'setSinkId' in HTMLMediaElement.prototype;

export default function VoiceVideoSettings(): JSX.Element {
    const { call } = useVoiceContext();
    const [devices, setDevices] = useState<DeviceLists>(EMPTY_LISTS);
    // Device labels are hidden by the browser until you allow mic/camera once
    const [hasLabels, setHasLabels] = useState(true);
    const [selected, setSelected] = useState<Record<DeviceKind, string>>(() => ({
        microphone: getPreferredDevice('microphone'),
        camera: getPreferredDevice('camera'),
        speaker: getPreferredDevice('speaker'),
    }));
    const [options, setOptions] = useState<VoiceOptions>(() => getVoiceOptions());

    const applyDevices = useCallback((all: MediaDeviceInfo[]) => {
        const lists: DeviceLists = { audioinput: [], audiooutput: [], videoinput: [] };
        for (const device of all) {
            if (device.kind in lists && device.deviceId) lists[device.kind].push(device);
        }
        setDevices(lists);
        setHasLabels(all.some((device) => device.label));
    }, []);

    const loadDevices = useCallback(
        () => readDevices().then(applyDevices).catch((err) => console.error('[settings]', err)),
        [applyDevices]
    );

    useEffect(() => {
        readDevices().then(applyDevices).catch((err) => console.error('[settings]', err));
        navigator.mediaDevices?.addEventListener('devicechange', loadDevices);
        return () => navigator.mediaDevices?.removeEventListener('devicechange', loadDevices);
    }, [applyDevices, loadDevices]);

    async function allowAccess() {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: true });
            stream.getTracks().forEach((track) => track.stop());
        } catch {
            try {
                // Maybe there's no camera: ask for the microphone only
                const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
                stream.getTracks().forEach((track) => track.stop());
            } catch (err) {
                console.error('[settings] permission denied', err);
            }
        }
        await loadDevices();
    }

    function choose(kind: DeviceKind, deviceId: string, list: MediaDeviceInfo[]) {
        const device = list.find((d) => d.deviceId === deviceId) ?? { deviceId: 'default' as const, label: '' as const };
        setPreferredDevice(kind, device);
        setSelected((current) => ({ ...current, [kind]: deviceId }));
        // Already in a call? Switch right away.
        if (call) {
            const id = deviceId === 'default' ? undefined : deviceId;
            if (kind === 'microphone') call.microphone.select(id).catch(console.error);
            if (kind === 'camera') call.camera.select(id).catch(console.error);
            if (kind === 'speaker') call.speaker.select(deviceId === 'default' ? '' : deviceId);
        }
    }

    function changeOption(key: keyof VoiceOptions, value: boolean) {
        const next = { ...options, [key]: value };
        setOptions(next);
        setVoiceOptions(next);
        call?.microphone.setDefaultConstraints(microphoneConstraints(next));
    }

    return (
        <div className="space-y-8">
            <h2 className="text-xl font-semibold text-shear-strong">Voice &amp; Video</h2>

            {!hasLabels && (
                <div className="flex items-center justify-between gap-4 rounded-md bg-shear-accent/15 p-3 text-sm text-shear-text">
                    <span>Allow Gloom to use your microphone and camera to see their names here.</span>
                    <button type="button" className="btn-primary shrink-0 py-2" onClick={allowAccess}>
                        Allow access
                    </button>
                </div>
            )}

            <section className="grid gap-6 sm:grid-cols-2">
                <DeviceSelect
                    label="Input device"
                    value={selected.microphone}
                    devices={devices.audioinput}
                    onChange={(id) => choose('microphone', id, devices.audioinput)}
                />
                {canPickSpeaker ? (
                    <DeviceSelect
                        label="Output device"
                        value={selected.speaker}
                        devices={devices.audiooutput}
                        onChange={(id) => choose('speaker', id, devices.audiooutput)}
                    />
                ) : (
                    <div>
                        <p className="labelTitle mb-2">Output device</p>
                        <p className="text-sm text-shear-faint">
                            Your browser always uses the system speakers. Change them in your
                            computer&apos;s sound settings.
                        </p>
                    </div>
                )}
            </section>

            <section className="space-y-3">
                <MicTest deviceId={selected.microphone} options={options} />
                <SpeakerTest deviceId={canPickSpeaker ? selected.speaker : 'default'} />
            </section>

            <section className="space-y-4 border-t border-shear-border/60 pt-6">
                <h3 className="labelTitle">Voice processing</h3>
                <Toggle
                    label="Noise suppression"
                    description="Filters out background noise like fans and keyboards."
                    checked={options.noiseSuppression}
                    onChange={(value) => changeOption('noiseSuppression', value)}
                />
                <Toggle
                    label="Echo cancellation"
                    description="Stops others from hearing themselves when you don't use headphones."
                    checked={options.echoCancellation}
                    onChange={(value) => changeOption('echoCancellation', value)}
                />
                <p className="text-xs text-shear-faint">
                    Changes apply the next time you join a voice channel.
                </p>
            </section>

            <section className="space-y-4 border-t border-shear-border/60 pt-6">
                <h3 className="text-base font-semibold text-shear-strong">Video</h3>
                <DeviceSelect
                    label="Camera"
                    value={selected.camera}
                    devices={devices.videoinput}
                    onChange={(id) => choose('camera', id, devices.videoinput)}
                />
                <CameraPreview deviceId={selected.camera} />
            </section>
        </div>
    );
}

async function readDevices(): Promise<MediaDeviceInfo[]> {
    if (!navigator.mediaDevices?.enumerateDevices) return [];
    return navigator.mediaDevices.enumerateDevices();
}

function DeviceSelect({
    label,
    value,
    devices,
    onChange,
}: {
    label: string;
    value: string;
    devices: MediaDeviceInfo[];
    onChange: (deviceId: string) => void;
}): JSX.Element {
    // The browser's own "default" entry, if any, is listed as "Default"
    const options = devices.filter((device) => device.deviceId !== 'default');
    const known = value === 'default' || options.some((device) => device.deviceId === value);

    return (
        <label className="block">
            <span className="labelTitle mb-2 block">{label}</span>
            <select
                className="shear-input cursor-pointer"
                value={known ? value : 'default'}
                onChange={(event) => onChange(event.target.value)}
            >
                <option value="default">Default</option>
                {options.map((device, index) => (
                    <option key={device.deviceId} value={device.deviceId}>
                        {device.label || `${label} ${index + 1}`}
                    </option>
                ))}
            </select>
        </label>
    );
}

export function Toggle({
    label,
    description,
    checked,
    onChange,
}: {
    label: string;
    description: string;
    checked: boolean;
    onChange: (checked: boolean) => void;
}): JSX.Element {
    return (
        <label className="flex cursor-pointer items-start justify-between gap-6">
            <span>
                <span className="block font-medium text-shear-strong">{label}</span>
                <span className="block text-sm text-shear-muted">{description}</span>
            </span>
            <span className="relative mt-1 inline-flex shrink-0">
                <input
                    type="checkbox"
                    role="switch"
                    className="peer sr-only"
                    checked={checked}
                    onChange={(event) => onChange(event.target.checked)}
                />
                <span className="h-6 w-10 rounded-full bg-shear-faint transition-colors peer-checked:bg-shear-green peer-focus-visible:ring-2 peer-focus-visible:ring-shear-accent" />
                <span className="absolute top-1 left-1 h-4 w-4 rounded-full bg-white transition-transform peer-checked:translate-x-4" />
            </span>
        </label>
    );
}

/** "Let's check": shows how loud your microphone is. */
function MicTest({ deviceId, options }: { deviceId: string; options: VoiceOptions }): JSX.Element {
    const [testing, setTesting] = useState(false);
    const [level, setLevel] = useState(0);
    const [error, setError] = useState<string>();

    useEffect(() => {
        if (!testing) return;
        let stopped = false;
        let stream: MediaStream | undefined;
        let audioContext: AudioContext | undefined;
        let frame = 0;

        navigator.mediaDevices
            .getUserMedia({
                audio: {
                    ...microphoneConstraints(options),
                    ...(deviceId !== 'default' ? { deviceId: { exact: deviceId } } : {}),
                },
            })
            .then((mediaStream) => {
                stream = mediaStream;
                if (stopped) return;
                audioContext = new AudioContext();
                const analyser = audioContext.createAnalyser();
                analyser.fftSize = 512;
                audioContext.createMediaStreamSource(mediaStream).connect(analyser);
                const samples = new Uint8Array(analyser.fftSize);
                const tick = () => {
                    analyser.getByteTimeDomainData(samples);
                    let sum = 0;
                    for (const sample of samples) sum += ((sample - 128) / 128) ** 2;
                    setLevel(Math.min(1, Math.sqrt(sum / samples.length) * 4));
                    frame = requestAnimationFrame(tick);
                };
                tick();
            })
            .catch(() => {
                setError("Couldn't use that microphone. Check that Gloom is allowed to use it.");
                setTesting(false);
            });

        return () => {
            stopped = true;
            cancelAnimationFrame(frame);
            stream?.getTracks().forEach((track) => track.stop());
            audioContext?.close();
            setLevel(0);
        };
    }, [testing, deviceId, options]);

    const bars = 30;
    const lit = Math.round(level * bars);

    return (
        <div>
            <p className="labelTitle mb-2">Mic test</p>
            <div className="flex items-center gap-4">
                <button
                    type="button"
                    className="btn-primary w-28 shrink-0 py-2"
                    onClick={() => {
                        setError(undefined);
                        setTesting((current) => !current);
                    }}
                >
                    {testing ? 'Stop' : "Let's check"}
                </button>
                <div className="flex h-6 flex-1 items-center gap-1" aria-label="Microphone level">
                    {Array.from({ length: bars }, (_, index) => (
                        <span
                            key={index}
                            className={`h-full flex-1 rounded-sm transition-colors duration-75 ${
                                index < lit ? 'bg-shear-green' : 'bg-shear-faint/40'
                            }`}
                        />
                    ))}
                </div>
            </div>
            <p className="mt-2 text-xs text-shear-faint">
                {error ?? (testing ? 'Say something: the bars should move.' : 'Having mic issues? Start a test and say something.')}
            </p>
        </div>
    );
}

const SPEAKER_SOUNDS = [
    '/sounds/MIGUEL.mp3',
    '/sounds/blush-rizz-sound-effect.mp3',
    '/sounds/dexter-meme.mp3',
    '/sounds/enrique.mp3',
    '/sounds/explosion-sound.mp3',
    '/sounds/jovani-mosca.mp3',
    '/sounds/jovani-vazquez-azul.mp3',
    '/sounds/perrito-encerrado.mp3',
    '/sounds/smooth-criminal.mp3',
    '/sounds/undertaker.mp3',
];

/** Plays an MP3 sound through chosen speakers */
function SpeakerTest({ deviceId }: { deviceId: string }): JSX.Element {
    const [playing, setPlaying] = useState(false);
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const lastIndexRef = useRef<number | null>(null);

    useEffect(() => {
        return () => {
            audioRef.current?.pause();
            audioRef.current = null;
        };
    }, []);

    async function play() {
        if (playing || SPEAKER_SOUNDS.length === 0) return;
        setPlaying(true);

        let currentIndex = Math.floor(Math.random() * SPEAKER_SOUNDS.length);
        if (SPEAKER_SOUNDS.length > 1 && currentIndex === lastIndexRef.current) {
            currentIndex = (currentIndex + 1) % SPEAKER_SOUNDS.length;
        }
        lastIndexRef.current = currentIndex;

        const audio = new Audio(SPEAKER_SOUNDS[currentIndex]);
        audioRef.current = audio;

        try {
            const withSink = audio as HTMLAudioElement & { setSinkId?: (id: string) => Promise<void> };
            if (deviceId !== 'default' && withSink.setSinkId) {
                await withSink.setSinkId(deviceId);
            }

            await new Promise<void>((resolve, reject) => {
                audio.onended = () => resolve();
                audio.onerror = () => reject(new Error('Failed to load or play MP3'));
                audio.play().catch(reject);
            });
        } catch (err) {
            console.error('[settings] speaker test failed', err);
        } finally {
            audio.pause();
            audio.currentTime = 0;
            if (audioRef.current === audio) {
                audioRef.current = null;
            }
            setPlaying(false);
        }
    }

    return (
        <div className="flex items-center gap-4">
            <button
                type="button"
                className="w-28 shrink-0 rounded-[3px] bg-shear-input py-2 text-sm font-medium text-shear-strong transition-colors hover:bg-shear-active disabled:opacity-50"
                onClick={play}
                disabled={playing}
            >
                {playing ? 'Playing…' : 'Test sound'}
            </button>
            <p className="text-xs text-shear-faint">Plays a short sound through your output device.</p>
        </div>
    );
}

/** Live preview of the chosen camera. */
function CameraPreview({ deviceId }: { deviceId: string }): JSX.Element {
    const [on, setOn] = useState(false);
    const [error, setError] = useState<string>();
    const videoRef = useRef<HTMLVideoElement>(null);

    useEffect(() => {
        if (!on) return;
        let stream: MediaStream | undefined;
        let stopped = false;
        navigator.mediaDevices
            .getUserMedia({
                video: deviceId !== 'default' ? { deviceId: { exact: deviceId } } : true,
            })
            .then((mediaStream) => {
                stream = mediaStream;
                if (stopped) {
                    mediaStream.getTracks().forEach((track) => track.stop());
                    return;
                }
                if (videoRef.current) videoRef.current.srcObject = mediaStream;
            })
            .catch(() => {
                setError("Couldn't use that camera. Check that Gloom is allowed to use it.");
                setOn(false);
            });
        return () => {
            stopped = true;
            stream?.getTracks().forEach((track) => track.stop());
        };
    }, [on, deviceId]);

    return (
        <div className="flex flex-col items-start gap-3">
            <div className="flex aspect-video w-full max-w-md items-center justify-center overflow-hidden rounded-lg bg-shear-rail">
                {on ? (
                    <video ref={videoRef} autoPlay playsInline muted className="h-full w-full -scale-x-100 object-cover" />
                ) : (
                    <p className="px-6 text-center text-sm text-shear-faint">
                        {error ?? 'Your camera preview shows here.'}
                    </p>
                )}
            </div>
            <button
                type="button"
                className="btn-primary py-2"
                onClick={() => {
                    setError(undefined);
                    setOn((current) => !current);
                }}
            >
                {on ? 'Stop video' : 'Test video'}
            </button>
        </div>
    );
}
