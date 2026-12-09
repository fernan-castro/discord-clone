'use client';

import { useCallback, useEffect, useState } from "react";
import { SignInButton, SignUpButton, useUser } from "@clerk/nextjs";
import { User } from "stream-chat";
import MyChat from "@/components/MyChat";
import { ShearLogo } from "@/components/icons";
import FullScreenLoader from "@/components/FullScreenLoader";

type HomeState = {
  apiKey: string;
  user: User;
  token: string;
};

export default function Home() {
  const { isLoaded, isSignedIn, user: clerkUser } = useUser();
  const [homeState, setHomeState] = useState<HomeState | undefined>();
  const [error, setError] = useState<string | undefined>();

  const registerUser = useCallback(async () => {
    const userId = clerkUser?.id;
    const mail = clerkUser?.primaryEmailAddress?.emailAddress;

    if (userId && mail) {
      const response = await fetch("/api/register-user", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: userId, email: mail }),
      });
      return await response.json();
    }
  }, [clerkUser]);

  useEffect(() => {
    // 1. Wait for Clerk to load a signed-in user
    if (!clerkUser) return;

    const getUserToken = async (userId: string, userName: string) => {
      const response = await fetch("/api/token", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: userId }),
      });
      const responseBody = await response.json();
      const token = responseBody.token;

      if (!token) {
        throw new Error("Token not found");
      }

      const user: User = {
        id: userId,
        name: userName,
        image: `https://getstream.io/random_png/?id=${userId}&name=${encodeURIComponent(userName)}`,
      };

      const apiKey = process.env.NEXT_PUBLIC_STREAM_API_KEY;
      if (!apiKey) {
        throw new Error("NEXT_PUBLIC_STREAM_API_KEY is not set");
      }
      setHomeState({ apiKey, user, token });
    };

    const init = async () => {
      // 2. Register the user with Stream the first time they sign in
      if (!clerkUser.publicMetadata?.streamRegistered) {
        await registerUser();
        // Refresh the Clerk user so publicMetadata.streamRegistered is true
        await clerkUser.reload();
      }

      // 3. Get a Stream token (works for both chat and video)
      await getUserToken(
        clerkUser.id,
        clerkUser.username ||
          clerkUser.primaryEmailAddress?.emailAddress ||
          "Unknown"
      );
    };

    init().catch((err) => {
      console.error(err);
      setError("Could not connect to Shear. Please refresh the page.");
    });
  }, [clerkUser, registerUser]);

  if (!isLoaded) {
    return <FullScreenLoader />;
  }

  if (!isSignedIn) {
    return <Welcome />;
  }

  if (error) {
    return <FullScreenLoader message={error} spinning={false} />;
  }

  if (!homeState) {
    return <FullScreenLoader message="Connecting…" />;
  }

  return <MyChat {...homeState} />;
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
