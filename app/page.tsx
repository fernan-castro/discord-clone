'use client';

import { useEffect, useState } from "react";
import { SignInButton, SignUpButton, useUser } from "@clerk/nextjs";
import { User } from "stream-chat";
import MyChat from "@/components/MyChat";
import { ShearLogo } from "@/components/icons";
import FullScreenLoader from "@/components/FullScreenLoader";
import ProfileForm from "@/components/Profile/ProfileForm";
import { syncProfile } from "@/lib/syncProfile";

type HomeState = {
  apiKey: string;
  user: User;
  token: string;
};

export default function Home() {
  const { isLoaded, isSignedIn, user: clerkUser } = useUser();
  const [homeState, setHomeState] = useState<HomeState | undefined>();
  const [error, setError] = useState<string | undefined>();

  const userId = clerkUser?.id;
  const hasUsername = !!clerkUser?.username;

  useEffect(() => {
    // 1. Wait for Clerk to load a signed-in user who has a username
    if (!userId || !hasUsername) return;

    const init = async () => {
      // 2. Copy the profile (display name, username, picture) to Stream
      const profile = await syncProfile();

      // 3. Get a Stream token (works for both chat and video)
      const response = await fetch("/api/token", { method: "POST" });
      if (!response.ok) {
        throw new Error(`Getting a Stream token failed (${response.status})`);
      }
      const { token } = await response.json();
      if (!token) {
        throw new Error("Token not found");
      }

      const apiKey = process.env.NEXT_PUBLIC_STREAM_API_KEY;
      if (!apiKey) {
        throw new Error("NEXT_PUBLIC_STREAM_API_KEY is not set");
      }

      const user: User = {
        id: profile.userId,
        name: profile.name,
        username: profile.username,
        image: profile.image,
      };
      setHomeState({ apiKey, user, token });
    };

    init().catch((err) => {
      console.error(err);
      setError("Could not connect to Shear. Please refresh the page.");
    });
    // Only re-run when the person changes or gets a username, not on every
    // Clerk update (editing the profile syncs on its own).
  }, [userId, hasUsername]);

  if (!isLoaded) {
    return <FullScreenLoader />;
  }

  if (!isSignedIn) {
    return <Welcome />;
  }

  // Accounts made before usernames were required need to pick one first
  if (!hasUsername) {
    return <ChooseUsername />;
  }

  if (error) {
    return <FullScreenLoader message={error} spinning={false} />;
  }

  if (!homeState) {
    return <FullScreenLoader message="Connecting…" />;
  }

  return <MyChat {...homeState} />;
}

function ChooseUsername() {
  return (
    <main className="flex h-full items-center justify-center overflow-y-auto bg-shear-rail px-6 py-10">
      <div className="w-full max-w-md rounded-xl bg-shear-main p-8 shadow-2xl">
        <h1 className="text-center text-2xl font-bold text-shear-strong">Choose your username</h1>
        <p className="mt-2 mb-6 text-center text-sm text-shear-muted">
          This is how your friends find and @mention you on Shear. You can change it
          later.
        </p>
        {/* Saving updates the Clerk user, which shows the app automatically */}
        <ProfileForm submitLabel="Continue" onSaved={() => {}} />
      </div>
    </main>
  );
}

function Welcome() {
  return (
    <main className="relative flex h-full items-center justify-center overflow-hidden bg-shear-rail px-6">
      {/* soft glow in the background */}
      <div className="pointer-events-none absolute -top-40 left-1/2 h-[36rem] w-[36rem] -translate-x-1/2 rounded-full bg-shear-accent/25 blur-3xl" />

      <div className="relative w-full max-w-md rounded-xl bg-shear-main p-10 text-center shadow-2xl">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-shear-accent text-white">
          <ShearLogo className="h-9 w-9" />
        </div>
        <h1 className="text-3xl font-bold text-shear-strong">Welcome to Shear</h1>
        <p className="mt-2 text-shear-muted">
          Chat, talk and hang out with your friends in servers, text channels and voice
          channels.
        </p>

        <div className="mt-8 flex flex-col gap-3">
          <SignUpButton mode="modal">
            <button className="btn-primary w-full py-3 text-base">Create an account</button>
          </SignUpButton>
          <SignInButton mode="modal">
            <button className="w-full rounded-[3px] bg-shear-input py-3 text-base font-medium text-shear-strong transition-colors hover:bg-shear-active">
              Sign in
            </button>
          </SignInButton>
        </div>
      </div>
    </main>
  );
}
