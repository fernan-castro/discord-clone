import { JSX } from "react";
import {
    ServerBoost,
    InvitePeople,
    Settings,
    CreateChannel,
    CreateDirectory,
    SmileyFace,
    NotificationBell,
    Shield,
    Pen,
    Muted,
    Leave,
    Speaker,
} from "@/components/icons";

export type ListRowElement = {
    name: string;
    icon: JSX.Element;
    /** If set, clicking the row navigates here. */
    href?: string;
    bottomBorder?: boolean;
    purple?: boolean;
    red?: boolean;
    reverseOrder?: boolean;
};

const icon = "h-[18px] w-[18px]";

export const menuItems: ListRowElement[] = [
    { name: "Server Boost", icon: <ServerBoost className={icon} />, bottomBorder: true },
    {
        name: "Invite People",
        icon: <InvitePeople className={icon} />,
        href: "/?invite=true",
        bottomBorder: false,
        purple: true,
    },
    { name: "Server Settings", icon: <Settings className={icon} />, bottomBorder: false },
    {
        name: "Create Channel",
        icon: <CreateChannel className={icon} />,
        href: "/?createChannel=true&type=text",
        bottomBorder: false,
    },
    {
        name: "Create Voice Channel",
        icon: <Speaker className={icon} />,
        href: "/?createChannel=true&type=voice",
        bottomBorder: false,
    },
    { name: "Create Directory", icon: <CreateDirectory className={icon} />, bottomBorder: false },
    { name: "App Directory", icon: <SmileyFace className={icon} />, bottomBorder: true },
    { name: "Notification Settings", icon: <NotificationBell className={icon} />, bottomBorder: false },
    { name: "Privacy Settings", icon: <Shield className={icon} />, bottomBorder: true },
    { name: "Edit Server Profile", icon: <Pen className={icon} />, bottomBorder: false },
    { name: "Hide Muted Channels", icon: <Muted className={icon} />, bottomBorder: true },
    { name: "Leave Server", icon: <Leave className={icon} />, bottomBorder: false, red: true },
];
