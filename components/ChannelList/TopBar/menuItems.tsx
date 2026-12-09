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
 } from "@/components/icons";
import { Server } from "http";

export type ListRowElement = {
    name: string;
    icon: JSX.Element;
    bottomBorder?: boolean;
    purple?: boolean;
    red?: boolean;
    reverseOrder?: boolean;
};

export const menuItems: ListRowElement[] =[
    { name:"Server Boost", icon: <ServerBoost></ServerBoost>, bottomBorder: true },
    { name:"Invite People", icon: <InvitePeople></InvitePeople>, bottomBorder: false, purple: true },
    { name:"Server Settings", icon: <Settings></Settings>, bottomBorder: false },
    { name:"Create Channel", icon: <CreateChannel></CreateChannel>, bottomBorder: false },
    { name:"Create Directory", icon: <CreateDirectory/>, bottomBorder: false },
    { name:"App Directory", icon: <SmileyFace/>, bottomBorder: true },
    { name:"Notification Settings", icon: <NotificationBell/>, bottomBorder: false },
    { name:"Privacy Settings", icon: <Shield/>, bottomBorder: true },
    { name:"Edit Server Profile", icon: <Pen/>, bottomBorder: false },
    { name:"Hited Muted Channels", icon: <Muted/>, bottomBorder: true },
    { name:"Leave Server", icon: <Leave/>, bottomBorder: false, red: true },
];