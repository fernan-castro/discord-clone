import { JSX, useEffect } from "react";
import { useChatContext } from "stream-chat-react";
import { useDiscordContext } from "@/contexts/discordContext";
import { useFriendsContext } from "@/contexts/friendsContext";
import { Users } from "@/components/icons";
import { useVoiceChannels } from "@/hooks/useVoiceChannels";
import { useLiveChannelList } from "@/hooks/useLiveChannelList";
import ChannelListTopBar from "./TopBar/ChannelListTopBar";
import CategoryItem from "./CategoryItems";
import CustomChannelPreview from "./CustomChannelPreview";
import VoiceChannelItem from "./VoiceChannelItem";
import ChannelListBottomBar from "./BottomBar/ChannelListBottomBar";
import CreateChannelForm from "./CreateChannelForm/CreateChannelForm";
import InviteDialog from "./InviteDialog/InviteDialog";

export function CustomChannelList(): JSX.Element {
    const { server, channelsByCategories } = useDiscordContext();
    const voiceChannels = useVoiceChannels(server?.name);
    // New / removed / renamed channels show up without a page refresh
    useLiveChannelList();

    // When you open a server, select its first text channel, unless the
    // channel you're in already belongs to this server (e.g. after a reload
    // of the list because someone made a new channel).
    const { channel: activeChannel, setActiveChannel } = useChatContext();
    useEffect(() => {
        if (!server) return;
        const serverChannels = Array.from(channelsByCategories.values()).flat();
        if (serverChannels.length === 0) return;
        if (activeChannel && serverChannels.some((channel) => channel.cid === activeChannel.cid)) return;
        setActiveChannel(serverChannels[0]);
        // Only re-check when the server or its channels change
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [server, channelsByCategories]);
    const serverName = server?.name || "Direct Messages";
    const { friendsOpen, setFriendsOpen, incoming } = useFriendsContext();

    return (
        <div className="flex h-full w-full flex-col bg-shear-sidebar">
            <ChannelListTopBar serverName={serverName} isServer={!!server} />

            <div className="min-h-0 flex-1 overflow-y-auto pt-3 pb-2">
                {/* Direct Messages home: a "Friends" entry above the DMs */}
                {!server && (
                    <div className="mx-2 mb-3">
                        <button
                            type="button"
                            className={`channel-row py-2.5 ${friendsOpen ? "channel-row--active" : ""}`}
                            onClick={() => setFriendsOpen(true)}
                        >
                            <Users className="h-6 w-6 shrink-0" />
                            <span className="flex-1 truncate">Friends</span>
                            {incoming.length > 0 && (
                                <span className="rounded-full bg-shear-red px-1.5 text-xs font-bold text-white">
                                    {incoming.length}
                                </span>
                            )}
                        </button>
                    </div>
                )}
                {Array.from(channelsByCategories.keys()).map((category, index) => (
                    <CategoryItem
                        key={`${category}-${index}`}
                        category={category}
                        createHref={
                            server
                                ? `/?createChannel=true&type=text&category=${encodeURIComponent(category)}`
                                : undefined
                        }
                    >
                        {(channelsByCategories.get(category) || []).map((channel) => (
                            <CustomChannelPreview key={channel.id} channel={channel} />
                        ))}
                        {(channelsByCategories.get(category) || []).length === 0 && (
                            <p className="px-4 py-1 text-sm text-shear-faint">Nothing here yet.</p>
                        )}
                    </CategoryItem>
                ))}

                {server && (
                    <CategoryItem
                        category="Voice Channels"
                        createHref="/?createChannel=true&type=voice"
                    >
                        {voiceChannels.map((call) => (
                            <VoiceChannelItem key={call.cid} call={call} serverName={server.name} />
                        ))}
                        {voiceChannels.length === 0 && (
                            <p className="px-4 py-1 text-sm text-shear-faint">
                                No voice channels yet. Press + to add one.
                            </p>
                        )}
                    </CategoryItem>
                )}
            </div>

            <CreateChannelForm />
            <InviteDialog />

            <ChannelListBottomBar />
        </div>
    );
}
