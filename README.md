# Shear

A Discord-style chat app: servers, text channels, direct messages and
voice/video channels. Built with Next.js, Clerk (sign-in), Stream Chat
(messages) and Stream Video (calls), styled with Tailwind CSS.

## Setup

Create a `.env.local` file in the project root:

```
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=...
CLERK_SECRET_KEY=...

# The same Stream app is used for chat AND video
NEXT_PUBLIC_STREAM_API_KEY=...
STREAM_API_KEY=...
STREAM_API_SECRET=...
```

Then run `npm install` and `npm run dev`.

## How voice channels work

- A voice channel is a Stream Video call of type `default`. It is tagged
  with `custom.serverName`, so `videoClient.queryCalls` can find all
  voice channels of a server (`hooks/useVoiceChannels.ts`).
- Create one from the `+` next to **Voice Channels** or from the server
  menu (**Create Voice Channel**).
- Clicking a voice channel joins it (mic on, camera off). You stay
  connected while you browse text channels; the **Voice Connected** panel
  at the bottom left lets you go back to the call, turn your camera on or
  hang up. The voice connection lives in `contexts/voiceContext.tsx`.
- The mic and headphone buttons next to your name mute / deafen you.

#TODO (frontend)
- [ ] home/welcome page
- [ ] sign in buttons
- [ ] general app page



#TODO (backend)
- [ ] usernames and show them instead of emails
- [x] text channels
- [x] voice and video channels
- [ ] finish servers buttons (settings, etc.)
- [ ] check limits on storage, connections, users, etc.


#TODO (vercel)
- [ ] turn on analytics

#TODO (security)
- [ ] (not yet defined)


#TODO 








------------------------------------------------------------------------------------------------------------------------------------


This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

