import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
// Stream's styles first, so our theme in globals.css can override them.
import "stream-chat-react/dist/css/v2/index.css";
import "@stream-io/video-react-sdk/dist/css/styles.css";
import "./globals.css";
import { ClerkProvider } from "@clerk/nextjs";
import { DiscordContextProvider } from "@/contexts/discordContext";
import { Analytics } from "@vercel/analytics/next"

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Shear",
  description: "Chat, talk and hang out with your friends.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider
      appearance={{
        variables: {
          colorPrimary: "#5865f2",
          colorBackground: "#313338",
          colorText: "#f2f3f5",
          colorTextSecondary: "#b5bac1",
          colorInputBackground: "#1e1f22",
          colorInputText: "#dbdee1",
          colorNeutral: "#dbdee1",
        },
      }}
    >
      <html lang="en">
        <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
          <DiscordContextProvider>{children}</DiscordContextProvider>
          <Analytics />
        </body>
      </html>
    </ClerkProvider>
  );
}
