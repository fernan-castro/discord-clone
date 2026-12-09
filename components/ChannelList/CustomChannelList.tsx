import { JSX } from "react";
import { useDiscordContext } from "@/contexts/discordContext";
import { useVoiceChannels } from "@/hooks/useVoiceChannels";
import ChannelListTopBar from "./TopBar/ChannelListTopBar";
import CategoryItem from "./CategoryItems";
import CustomChannelPreview from "./CustomChannelPreview";
import VoiceChannelItem from "./VoiceChannelItem";
import ChannelListBottomBar from "./BottomBar/ChannelListBottomBar";
import CreateChannelForm from "./CreateChannelForm/CreateChannelForm";

export function CustomChannelList(): JSX.Element {
    const { server, channelsByCategories } = useDiscordContext();
    const voiceChannels = useVoiceChannels(server?.name);
    const serverName = server?.name || "Direct Messages";

    return (
        <div className="flex h-full w-full flex-col bg-shear-sidebar">
            <ChannelListTopBar serverName={serverName} isServer={!!server} />

            <div className="min-h-0 flex-1 overflow-y-auto pt-3 pb-2">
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

            <ChannelListBottomBar />
        </div>
    );
}
