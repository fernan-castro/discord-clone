# Shear

A Discord-style chat app: servers, text channels, direct messages and
voice/video channels. Built with Next.js, Clerk (sign-in), Stream Chat
(messages) and Stream Video (calls), styled with Tailwind CSS.

---

## Testers:
- jabel
- dannand
- yandy

## TODO — before production

### Accounts & keys
- [x] Clerk: usernames on + required, sign-in with username on (same as dev)
- [ ] Clerk: set sign-up to **Restricted / invite-only** so only invited friends can join
- [ ] Create a **separate Stream app for production** (keep the current one for dev/testing)
- [ ] Stream (prod app): make sure **Video is enabled**
- [ ] Stream (prod app): check "Disable Auth Checks" is **OFF**
- [ ] Stream (prod app): check channel and call permissions (who can create channels, join calls)

### Servers and channels
- [x] Add friends system
- [ ] Changing how to add icon when creating server (it takes url i want it to take an image)
- [ ] Implement the buttons on the server top bar area(the one that has server boost, invite people, server settings, etc)
- [ ] A member list on the right side with online and offline sections.
- [ ] A real "server" object. Right now a server is just channels sharing a name, so renaming or deleting one is hard, and two servers with the same name get mixed up. Consider storing servers somewhere (for example a Stream channel per server, or a small database).
- [ ] Invite links, so people can join a server without being picked one by one.
- [ ] New members should get access to all of the server's channels. Right now each channel has its own member list.
- [ ] Rename and delete channels, and reorder them by dragging.
- [ ] Unread and @mention badges on server icons.
- [ ] A member list on the right side with online and offline sections.
- [ ] Let friend control your computer (?)

### Messages
- [x] Start a DM with someone. There's no button for it yet.
- [ ] Edit messages and show "(edited)".
- [x] Upload files and images.
- [ ] An emoji picker and GIFs.
- [x] Typing indicator ("Sam is typing…").
- [ ] Reply/quote a message, and pin messages.
- [ ] Search messages.

### Sound
- [ ] Join and leave sounds
- [ ] Sound when someone else enters or leaves
- [ ] Mute, unmute, deafen and undeafen sounds.
- [ ] A new-message sound when the message is in a channel you're not looking at, or the tab isn't focused.
- [ ] A ringtone for incoming DM calls (once DM calls exist).
- [ ] A sound settings section: master volume and an on/off switch for each sound.

### Profile and settings
- [x] Make the gear button in the user panel open a settings page.
- [x] Usernames and display names instead of emails.
- [ ] Upload a profile picture.
- [ ] Status: online, idle, do not disturb, invisible, and a custom status.

### Frontend
- [ ] home/welcome page (change layout, add buttons elsewhere like in the DMs/friends area, make it different from discord)
- [ ] following prev. bullet point. Have maybe connect apps part, connected apps. Discord modifications down below
- [x] sign in buttons
- [ ] general app page
- [ ] Customizable app enter (like putting your own song snippet or gif or something)
- [ ] Responsive layout for mobile
- [ ] Customize colors of app (outside of dark and light mode)

### Backend
- [x] usernames and show them instead of emails
- [x] text channels
- [x] voice and video channels
- [ ] finish servers buttons (settings, etc.)
- [x] check limits on storage, connections, users, etc.
- [ ] Autorefresh or autoupdate

### Hosting (Vercel)
- [ ] Import the GitHub repo into Vercel
- [ ] Add environment variables in Vercel (production keys, not dev ones):
  - `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` / `CLERK_SECRET_KEY`
  - `NEXT_PUBLIC_STREAM_API_KEY` / `STREAM_API_KEY` / `STREAM_API_SECRET`
- [ ] Connect my domain to Vercel, then add it to Clerk's production instance (DNS records)
- [ ] Never commit `.env.local` (already in `.gitignore`)

### Security
- [x] `/api/token` and `/api/register-user` only work for the signed-in user
- [x] Emails are no longer shown to other users
- [x] Critical / high npm vulnerabilities fixed
- [ ] Make Stream tokens expire (e.g. 24h) and refresh them automatically
- [ ] Run `npm audit` one last time; don't use `--force`

### Code clean-up
- [ ] Remove leftover `console.log`s (e.g. `hooks/useClient.ts`)
- [ ] Remove unused image hosts in `next.config.ts` (unsplash)
- [ ] `npm run lint` and `npm run build` pass with no errors

### Test before launch (on the Vercel preview URL)
- [ ] Sign up with email and with Google; username screen works
- [ ] Create a server, text channel and voice channel
- [ ] Send messages, reactions, thread replies, delete a message
- [ ] Voice call with 2+ people **on different networks** (not the same Wi-Fi)
- [ ] Camera, screen share, mute/deafen, leave and rejoin a call
- [ ] Try on a phone (Chrome on Android, Safari on iPhone)
- [ ] Camera/mic permission prompts work (they need HTTPS; Vercel has it)

## TODO — launch day
- [ ] Delete test users: Clerk dashboard → Users, Stream dashboard → Users / Explorer
  (or skip this: fresh production instances start empty)
- [ ] Delete test channels and voice channels in the Stream dashboard
- [ ] Sign up myself first on the production site and pick my username
- [ ] Invite friends (Clerk invitations / allowlist)
- [ ] First test run together: chat + voice call

## TODO — after launch (with friends)
- [ ] Collect feedback and bugs in a list (or GitHub Issues)
- [ ] Check Vercel logs and Stream / Clerk dashboards for errors and usage
- [ ] Phone layout (drawer sidebar, bigger buttons, long-press message menu)
- [ ] Sound effects (join/leave voice, mute, new message, @mention ping)
- [ ] Start DMs and DM calls
- [ ] Make server menu items work (invite people, settings, leave server)
- [ ] Unread / mention badges on servers
- [ ] Member list with online / offline
- [ ] Edit messages, file uploads, emoji picker, GIFs, typing indicator
- [ ] Audio/video device settings, push-to-talk, noise cancellation
- [ ] Profile pictures, status (online / idle / do not disturb)
- [ ] Turn on Vercel Analytics

---

## Running locally
`npm install` then `npm run dev`. Keys go in `.env.local` (dev Clerk instance + dev Stream app).

---



---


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

