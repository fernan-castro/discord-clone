/**
 * Your chosen microphone / camera / speakers.
 *
 * Stream's video SDK already remembers the devices you pick during a call
 * (in localStorage, under '@stream-io/device-preferences') and selects them
 * again when you join the next call. The Settings page writes to that same
 * storage in the same format, so a device picked in Settings is used in
 * calls, and a device picked during a call shows up in Settings.
 */

export type DeviceKind = 'microphone' | 'camera' | 'speaker';

type StoredPreference = {
    selectedDeviceId: string;
    selectedDeviceLabel: string;
    muted?: boolean;
};

const STREAM_KEY = '@stream-io/device-preferences';

function readAll(): Partial<Record<DeviceKind, StoredPreference | StoredPreference[]>> {
    try {
        return JSON.parse(window.localStorage.getItem(STREAM_KEY) || '{}');
    } catch {
        return {};
    }
}

/** The device id you picked, or 'default'. */
export function getPreferredDevice(kind: DeviceKind): string {
    const entry = readAll()[kind];
    const first = Array.isArray(entry) ? entry[0] : entry;
    return first?.selectedDeviceId || 'default';
}

export function setPreferredDevice(kind: DeviceKind, device: MediaDeviceInfo | { deviceId: 'default'; label: '' }) {
    const all = readAll();
    const history = Array.isArray(all[kind]) ? (all[kind] as StoredPreference[]) : all[kind] ? [all[kind] as StoredPreference] : [];
    // Keep the mute state Stream saved for the current device
    const muted = history[0]?.muted;
    const next: StoredPreference = {
        selectedDeviceId: device.deviceId,
        selectedDeviceLabel: device.label,
        ...(typeof muted === 'boolean' ? { muted } : {}),
    };
    all[kind] = [next, ...history.filter((p) => p.selectedDeviceId !== device.deviceId)].slice(0, 3);
    try {
        window.localStorage.setItem(STREAM_KEY, JSON.stringify(all));
    } catch {
        // storage full or blocked: the choice just won't be remembered
    }
}

/** Extra voice options that are Shear's own. */
export type VoiceOptions = {
    noiseSuppression: boolean;
    echoCancellation: boolean;
};

const VOICE_KEY = 'shear-voice-options';
const DEFAULT_VOICE: VoiceOptions = { noiseSuppression: true, echoCancellation: true };

export function getVoiceOptions(): VoiceOptions {
    try {
        return { ...DEFAULT_VOICE, ...JSON.parse(window.localStorage.getItem(VOICE_KEY) || '{}') };
    } catch {
        return DEFAULT_VOICE;
    }
}

export function setVoiceOptions(options: VoiceOptions) {
    try {
        window.localStorage.setItem(VOICE_KEY, JSON.stringify(options));
    } catch {
        // ignore
    }
}

/** Microphone constraints for the browser (used when joining a call). */
export function microphoneConstraints(options = getVoiceOptions()): MediaTrackConstraints {
    return {
        noiseSuppression: options.noiseSuppression,
        echoCancellation: options.echoCancellation,
        autoGainControl: true,
    };
}
