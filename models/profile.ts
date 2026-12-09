/**
 * Shear has two names per person, like Discord:
 * - username: unique, used for @mentions. Stored and checked by Clerk.
 * - display name: shown in chat, anything you like, not unique. Stored in
 *   Clerk's `unsafeMetadata.displayName` (metadata the user may edit).
 */

export const DISPLAY_NAME_MAX_LENGTH = 32;

type ProfileSource = {
    username?: string | null;
    firstName?: string | null;
    unsafeMetadata?: Record<string, unknown>;
};

/** The display name someone chose, if any (trimmed, never empty). */
export function chosenDisplayName(user: ProfileSource): string | undefined {
    const value = user.unsafeMetadata?.displayName;
    if (typeof value !== 'string') return undefined;
    const trimmed = value.trim().slice(0, DISPLAY_NAME_MAX_LENGTH);
    return trimmed || undefined;
}

/** Name to show in chat: chosen display name, else first name, else username. */
export function displayNameFor(user: ProfileSource): string {
    return chosenDisplayName(user) || user.firstName?.trim() || user.username || 'User';
}
