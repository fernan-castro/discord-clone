import { JSX, useEffect, useState } from 'react';
import { useClerk } from '@clerk/nextjs';
import { CloseIcon, Leave } from '@/components/icons';
import { syncProfile } from '@/lib/syncProfile';
import MyProfile from './MyProfile';
import AccountSecurity from './AccountSecurity';
import VoiceVideoSettings from './VoiceVideoSettings';
import SoundSettings from './SoundSettings';

export type SettingsSection = 'profile' | 'account' | 'voice' | 'sounds';

const SECTIONS: Array<{ group: string; items: Array<{ id: SettingsSection; label: string }> }> = [
    {
        group: 'User Settings',
        items: [
            { id: 'profile', label: 'My Profile' },
            { id: 'account', label: 'Account & Security' },
        ],
    },
    {
        group: 'App Settings',
        items: [
            { id: 'voice', label: 'Voice & Video' },
            { id: 'sounds', label: 'Sounds' },
        ],
    },
];

/** Full-screen settings, opened from the gear in the user panel. */
export default function SettingsPage({
    initialSection = 'profile',
    onClose,
}: {
    initialSection?: SettingsSection;
    onClose: () => void;
}): JSX.Element {
    const [section, setSection] = useState<SettingsSection>(initialSection);
    const { signOut } = useClerk();

    const close = () => {
        // Names or picture may have changed in Clerk's own screens:
        // copy them to Stream so chat shows the latest.
        syncProfile().catch((err) => console.error('[settings]', err));
        onClose();
    };

    // Esc closes settings (unless a Clerk popup inside handled it)
    useEffect(() => {
        const onKey = (event: KeyboardEvent) => {
            if (event.key === 'Escape' && !event.defaultPrevented && !document.querySelector('.cl-modalBackdrop')) {
                close();
            }
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    });

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-label="Settings"
            className="fixed inset-0 z-50 flex bg-shear-main"
        >
            {/* Left: section list */}
            <nav className="flex w-56 shrink-0 justify-end overflow-y-auto bg-shear-sidebar py-14 pr-2 pl-4 lg:w-[30%]">
                <div className="w-full max-w-[13rem]">
                    {SECTIONS.map((group) => (
                        <div key={group.group} className="mb-4">
                            <p className="mb-1 px-2.5 text-xs font-bold tracking-wide text-shear-muted uppercase">
                                {group.group}
                            </p>
                            {group.items.map((item) => (
                                <button
                                    key={item.id}
                                    type="button"
                                    onClick={() => setSection(item.id)}
                                    aria-current={section === item.id ? 'page' : undefined}
                                    className={`mb-0.5 block w-full rounded px-2.5 py-1.5 text-left text-[15px] font-medium transition-colors ${
                                        section === item.id
                                            ? 'bg-shear-active text-shear-strong'
                                            : 'text-shear-muted hover:bg-shear-hover hover:text-shear-text'
                                    }`}
                                >
                                    {item.label}
                                </button>
                            ))}
                        </div>
                    ))}
                    <div className="mx-2.5 my-2 h-px bg-shear-border" />
                    <button
                        type="button"
                        onClick={() => signOut()}
                        className="flex w-full items-center justify-between rounded px-2.5 py-1.5 text-left text-[15px] font-medium text-shear-red transition-colors hover:bg-shear-hover"
                    >
                        Log Out
                        <Leave className="h-4 w-4" />
                    </button>
                </div>
            </nav>

            {/* Right: section content, with the close button beside it */}
            <div className="min-w-0 flex-1 overflow-y-auto">
                <div className="flex gap-6 px-10 py-14">
                    <div className="max-w-[46rem] min-w-0 flex-1">
                        {section === 'profile' && <MyProfile />}
                        {section === 'account' && <AccountSecurity />}
                        {section === 'voice' && <VoiceVideoSettings />}
                        {section === 'sounds' && <SoundSettings />}
                    </div>
                    <div className="sticky top-0 flex h-fit shrink-0 flex-col items-center gap-1">
                        <button
                            type="button"
                            onClick={close}
                            aria-label="Close settings"
                            className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-shear-faint text-shear-muted transition-colors hover:border-shear-text hover:text-shear-text"
                        >
                            <CloseIcon className="h-5 w-5" />
                        </button>
                        <span className="text-xs font-semibold text-shear-faint">ESC</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
