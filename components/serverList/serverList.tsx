import { JSX, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import CreateServerForm from "./createServerForm";
import { useChatContext } from "stream-chat-react";
import { Channel } from "stream-chat";
import { useDiscordContext } from "@/contexts/discordContext";
import { useVoiceContext } from "@/contexts/voiceContext";
import { useFriendsContext } from "@/contexts/friendsContext";
import { Plus, ShearLogo } from "@/components/icons";
import { useRailTooltip } from "./RailTooltip";

export default function ServerList(): JSX.Element {
    const { client } = useChatContext();
    const { server: activeServer, changeServer, refreshKey } = useDiscordContext();
    const { serverName: voiceServerName } = useVoiceContext();
    const { incoming, setFriendsOpen } = useFriendsContext();
    const [serverList, setServerList] = useState<DiscordServer[]>([]);
    const [initialized, setInitialized] = useState(false);
    // Goes up when someone adds you to a channel (e.g. invites you to a server)
    const [addedVersion, setAddedVersion] = useState(0);

    useEffect(() => {
        // Added to / removed from a channel, or a channel was deleted:
        // the list of servers may have changed
        const bump = () => setAddedVersion((version) => version + 1);
        const subscriptions = [
            client.on("notification.added_to_channel", bump),
            client.on("notification.removed_from_channel", bump),
            client.on("channel.deleted", bump),
        ];
        return () => subscriptions.forEach((subscription) => subscription.unsubscribe());
    }, [client]);

    const loadServerList = useCallback(async (): Promise<DiscordServer[]> => {
        const channels = await client.queryChannels(
            {
                type: "messaging",
                members: { $in: [client.userID as string] },
            },
            {},
            // Stream returns only 10 channels unless asked for more (30 is the maximum)
            { limit: 30 }
        );
        return channels
            .map((channel: Channel) => ({
                id: (channel.data?.data?.serverId as string) ?? channel.data?.data?.server,
                name: (channel.data?.data?.server as string) ?? "Unknown",
                image: channel.data?.data?.image,
            }))
            .filter((server: DiscordServer) => server.name !== "Unknown")
            .filter(
                (server: DiscordServer, index, self) =>
                    index === self.findIndex((serverObject) => serverObject.name === server.name)
            );
    }, [client]);

    useEffect(() => {
        let cancelled = false;
        loadServerList()
            .then((servers) => {
                if (cancelled) return;
                setServerList(servers);
                // Open the first server the very first time the app loads
                if (!initialized && servers.length > 0) {
                    changeServer(servers[0], client);
                } else if (!initialized) {
                    changeServer(undefined, client);
                }
                setInitialized(true);
            })
            .catch((err) => console.error("[ServerList]", err));
        return () => {
            cancelled = true;
        };
        // refreshKey: reload after a server is created; addedVersion: after being invited
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [loadServerList, refreshKey, addedVersion]);

    return (
        <nav className="flex h-full flex-col items-center gap-2 overflow-y-auto bg-shear-rail py-3" aria-label="Servers">
            <RailItem
                label="Direct Messages"
                active={activeServer === undefined}
                onClick={() => {
                    changeServer(undefined, client);
                    setFriendsOpen(true);
                }}
            >
                <span
                    className={`rounded-icon flex h-12 w-12 items-center justify-center transition-colors ${
                        activeServer === undefined
                            ? "bg-shear-accent text-white"
                            : "bg-shear-main text-shear-text group-hover:bg-shear-accent group-hover:text-white"
                    }`}
                >
                    <ShearLogo className="h-7 w-7" />
                </span>
                {/* Red badge: friend requests waiting for you */}
                {incoming.length > 0 && (
                    <span
                        className="absolute right-2.5 -bottom-0.5 flex h-5 min-w-5 items-center justify-center rounded-full border-[3px] border-shear-rail bg-shear-red px-1 text-[11px] font-bold text-white"
                        title={`${incoming.length} friend request${incoming.length === 1 ? '' : 's'}`}
                    >
                        {incoming.length}
                    </span>
                )}
            </RailItem>

            <div className="mx-auto h-0.5 w-8 shrink-0 rounded-full bg-shear-active" />

            {serverList.map((server) => {
                const isActive = server.name === activeServer?.name;
                return (
                    <RailItem
                        key={server.id ?? server.name}
                        label={server.name}
                        active={isActive}
                        onClick={() => changeServer(server, client)}
                    >
                        {server.image && checkIfUrl(server.image) ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                                className="rounded-icon h-12 w-12"
                                src={server.image}
                                width={48}
                                height={48}
                                alt=""
                            />
                        ) : (
                            <span
                                className={`rounded-icon flex h-12 w-12 items-center justify-center text-lg font-semibold transition-colors ${
                                    isActive
                                        ? "bg-shear-accent text-white"
                                        : "bg-shear-main text-shear-text group-hover:bg-shear-accent group-hover:text-white"
                                }`}
                            >
                                {initials(server.name)}
                            </span>
                        )}
                        {/* Green dot: you are in a voice channel of this server */}
                        {voiceServerName === server.name && (
                            <span
                                className="absolute right-3 bottom-0 h-4 w-4 rounded-full border-[3px] border-shear-rail bg-shear-green"
                                title="You are in a voice channel here"
                            />
                        )}
                    </RailItem>
                );
            })}

            <RailItem label="Add a Server" href="/?createServer=true">
                <span className="rounded-icon flex h-12 w-12 items-center justify-center bg-shear-main text-shear-green transition-colors group-hover:bg-shear-green group-hover:text-white">
                    <Plus className="h-6 w-6" />
                </span>
            </RailItem>

            <CreateServerForm />
        </nav>
    );
}

function RailItem({
    label,
    active = false,
    onClick,
    href,
    children,
}: {
    label: string;
    active?: boolean;
    onClick?: () => void;
    href?: string;
    children: React.ReactNode;
}): JSX.Element {
    const { handlers, tooltip } = useRailTooltip(label);
    const className = `sidebar-icon group shrink-0 ${active ? "selected-icon" : ""}`;

    if (href) {
        return (
            <Link href={href} className={className} aria-label={label} {...handlers}>
                {children}
                {tooltip}
            </Link>
        );
    }

    return (
        <button
            type="button"
            className={className}
            onClick={onClick}
            aria-label={label}
            aria-current={active ? "page" : undefined}
            {...handlers}
        >
            {children}
            {tooltip}
        </button>
    );
}

function checkIfUrl(path: string): boolean {
    try {
        new URL(path);
        return true;
    } catch {
        return false;
    }
}

/** "My Cool Server" -> "MCS" */
function initials(name: string): string {
    return name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 3)
        .map((word) => word.charAt(0))
        .join("");
}
