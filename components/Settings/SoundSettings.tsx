import { JSX, useState } from 'react';
import {
    getSoundSettings,
    playSound,
    setSoundSettings,
    SOUND_IDS,
    SOUND_LABELS,
    SoundId,
    SoundSettings as Settings,
} from '@/lib/sounds';
import { Toggle } from './VoiceVideoSettings';

/** Settings > Sounds: master volume and an on/off switch for each sound. */
export default function SoundSettings(): JSX.Element {
    const [settings, setSettings] = useState<Settings>(() => getSoundSettings());

    function update(next: Settings) {
        setSettings(next);
        setSoundSettings(next);
    }

    function toggle(id: SoundId, on: boolean) {
        update({ ...settings, enabled: { ...settings.enabled, [id]: on } });
        if (on) playSound(id, { force: true, volume: settings.volume });
    }

    const percent = Math.round(settings.volume * 100);

    return (
        <div className="space-y-8">
            <h2 className="text-xl font-semibold text-shear-strong">Sounds</h2>

            <section>
                <label htmlFor="sound-volume" className="labelTitle mb-2 block">
                    Volume
                </label>
                <div className="flex items-center gap-4">
                    <input
                        id="sound-volume"
                        type="range"
                        min={0}
                        max={100}
                        value={percent}
                        onChange={(event) => update({ ...settings, volume: Number(event.target.value) / 100 })}
                        // Preview once you let go of the slider
                        onPointerUp={() => playSound('message', { force: true, volume: settings.volume })}
                        onKeyUp={() => playSound('message', { force: true, volume: settings.volume })}
                        className="flex-1 accent-shear-accent"
                    />
                    <span className="w-10 text-right text-sm text-shear-muted tabular-nums">{percent}%</span>
                </div>
            </section>

            <section className="space-y-4 border-t border-shear-border/60 pt-6">
                <h3 className="labelTitle">Sound effects</h3>
                {SOUND_IDS.map((id) => (
                    <div key={id} className="flex items-start gap-3">
                        <button
                            type="button"
                            onClick={() => playSound(id, { force: true, volume: settings.volume })}
                            aria-label={`Preview ${SOUND_LABELS[id].label} sound`}
                            title="Preview"
                            className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-shear-input text-shear-muted transition-colors hover:bg-shear-active hover:text-shear-strong"
                        >
                            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true">
                                <path d="M8 5v14l11-7z" />
                            </svg>
                        </button>
                        <div className="flex-1">
                            <Toggle
                                label={SOUND_LABELS[id].label}
                                description={SOUND_LABELS[id].description}
                                checked={settings.enabled[id]}
                                onChange={(on) => toggle(id, on)}
                            />
                        </div>
                    </div>
                ))}
            </section>
        </div>
    );
}
