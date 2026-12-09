export type SyncedProfile = {
  userId: string;
  name: string;
  username: string;
  image: string;
};

/**
 * Asks the server to copy your Clerk profile (display name, username,
 * picture) to Stream. The server works out who you are from your Clerk
 * session, so no user id is sent.
 */
export async function syncProfile(): Promise<SyncedProfile> {
  const response = await fetch("/api/register-user", { method: "POST" });
  if (!response.ok) {
    throw new Error(`Syncing your profile failed (${response.status})`);
  }
  return await response.json();
}
