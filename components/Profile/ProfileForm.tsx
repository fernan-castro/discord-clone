import { JSX, useState } from 'react';
import { useReverification, useUser } from '@clerk/nextjs';
import { isClerkAPIResponseError, isReverificationCancelledError } from '@clerk/nextjs/errors';
import { DISPLAY_NAME_MAX_LENGTH, chosenDisplayName } from '@/models/profile';

/**
 * Username + display name form. Saves to Clerk, which checks that the
 * username is free and valid. Used by the first-time "choose a username"
 * screen and by the Edit Profile dialog.
 */
export default function ProfileForm({
    submitLabel,
    onSaved,
    onCancel,
}: {
    submitLabel: string;
    /** Called after Clerk saved the changes. */
    onSaved: () => void | Promise<void>;
    onCancel?: () => void;
}): JSX.Element | null {
    const { user } = useUser();
    const [username, setUsername] = useState(user?.username ?? '');
    const [displayName, setDisplayName] = useState(
        (user && chosenDisplayName(user)) ?? user?.firstName ?? ''
    );
    const [error, setError] = useState<string>();
    const [saving, setSaving] = useState(false);

    // Clerk treats changing your username as a sensitive action. If you
    // signed in a while ago, it asks you to confirm it's you (password or
    // email code) in a popup, then retries the save on its own.
    type UpdateParams = Parameters<NonNullable<typeof user>['update']>[0];
    const updateUser = useReverification((params: UpdateParams) => user!.update(params));

    if (!user) return null;

    const cleanUsername = username.trim().toLowerCase();

    async function save(event: React.FormEvent) {
        event.preventDefault();
        if (!user || !cleanUsername || saving) return;
        setSaving(true);
        setError(undefined);
        try {
            await updateUser({
                // Only send the username when it changed, so Clerk doesn't
                // complain that "your own" username is taken.
                ...(cleanUsername !== user.username ? { username: cleanUsername } : {}),
                unsafeMetadata: {
                    ...user.unsafeMetadata,
                    displayName: displayName.trim().slice(0, DISPLAY_NAME_MAX_LENGTH),
                },
            });
            await onSaved();
        } catch (err) {
            setError(
                isReverificationCancelledError(err)
                    ? 'You need to confirm it\'s you to save these changes.'
                    : isClerkAPIResponseError(err)
                    ? err.errors[0]?.longMessage || err.errors[0]?.message
                    : 'Something went wrong. Please try again.'
            );
        } finally {
            setSaving(false);
        }
    }

    return (
        <form onSubmit={save} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
                <label className="labelTitle" htmlFor="displayName">
                    Display Name <span className="font-normal normal-case">(optional)</span>
                </label>
                <input
                    className="shear-input"
                    id="displayName"
                    type="text"
                    autoComplete="nickname"
                    maxLength={DISPLAY_NAME_MAX_LENGTH}
                    placeholder={cleanUsername || 'How others see you'}
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                />
                <p className="text-xs text-shear-faint">
                    Shown in chat. Can be anything, emoji too. Leave it empty to use your
                    username.
                </p>
            </div>

            <div className="flex flex-col gap-2">
                <label className="labelTitle" htmlFor="username">
                    Username <span className="text-shear-red">*</span>
                </label>
                <div className="flex items-center rounded-[3px] bg-shear-rail pl-3 text-shear-faint">
                    @
                    <input
                        className="shear-input pl-1"
                        id="username"
                        type="text"
                        autoComplete="username"
                        autoCapitalize="none"
                        spellCheck={false}
                        required
                        value={username}
                        onChange={(e) => setUsername(e.target.value.replace(/\s/g, ''))}
                    />
                </div>
                <p className="text-xs text-shear-faint">
                    Unique. Letters, numbers, dashes and underscores.
                </p>
            </div>

            {error && (
                <p role="alert" className="rounded bg-shear-red/15 px-3 py-2 text-sm text-shear-red">
                    {error}
                </p>
            )}

            <div className="flex items-center justify-end gap-2">
                {onCancel && (
                    <button type="button" className="btn-link" onClick={onCancel}>
                        Cancel
                    </button>
                )}
                <button type="submit" className="btn-primary" disabled={!cleanUsername || saving}>
                    {saving ? 'Saving…' : submitLabel}
                </button>
            </div>
        </form>
    );
}
