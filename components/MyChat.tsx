import { JSX } from 'react';
import { useClient } from '@/hooks/useClient';
import { useVideoClient } from '@/hooks/useVideoClient';
import { User } from 'stream-chat';
import {
    Chat,
    Channel,
    ChannelList,
    MessageList,
    MessageInput,
    Window,
} from 'stream-chat-react';
import { StreamVideo } from '@stream-io/video-react-sdk';
import ServerList from './serverList/serverList';
import { CustomChannelList } from './ChannelList/CustomChannelList';
import CustomDateSeparator from './MessageList/CustomDateSeparator/CustomDateSeparator';
import CustomChannelHeader from './MessageList/CustomChannelHeader/CustomChannelHeader';
import CustomMessage from './MessageList/CustomMessage/CustomMessage';
import EmptyChannel from './MessageList/EmptyChannel';
import MyCall from './MyCall/MyCall';
import MessageSounds from './MessageSounds';
import FullScreenLoader from './FullScreenLoader';
import { VoiceContextProvider, useVoiceContext } from '@/contexts/voiceContext';
import { FriendsContextProvider, useFriendsContext } from '@/contexts/friendsContext';
import { useDiscordContext } from '@/contexts/discordContext';
import FriendsPage from './Friends/FriendsPage';
import MemberList from './MessageList/MemberList/MemberList';
import { MemberListContextProvider } from '@/contexts/memberListContext';

export default function MyChat({
    apiKey,
    user,
    token,
}: {
    apiKey: string;
    user: User;
    token: string;
}) {
    const chatClient = useClient({
        apiKey,
        user,
        tokenOrProvider: token,
    });
    const videoClient = useVideoClient({
        apiKey,
        user: { id: user.id, name: user.name, image: user.image },
        token,
    });

    const filters = {
        type: 'messaging',
        members: { $in: [user.id] },
    };

    const sort = { last_message_at: -1 as const };

    if (!chatClient || !videoClient) {
        return <FullScreenLoader message="Connecting…" />;
    }

    return (
        <Chat client={chatClient} theme="str-chat__theme-dark">
            <StreamVideo client={videoClient}>
                <VoiceContextProvider>
                    <FriendsContextProvider>
                    <MemberListContextProvider>
                    <MessageSounds />
                    <section className="layout">
                        {/* 1. Servers */}
                        <ServerList />

                        {/* 2. Channels of the selected server */}
                        <ChannelList
                            List={CustomChannelList}
                            filters={filters}
                            sort={sort}
                            // Don't auto-open a channel on start: we show the Friends page.
                            // Servers pick their first text channel (CustomChannelList).
                            setActiveChannelOnMount={false}
                        />

                        {/* 3. Main area: a text channel or a voice call */}
                        <MainArea />
                    </section>
                    </MemberListContextProvider>
                    </FriendsContextProvider>
                </VoiceContextProvider>
            </StreamVideo>
        </Chat>
    );
}

function MainArea(): JSX.Element {
    const { showCall } = useVoiceContext();
    const { friendsOpen } = useFriendsContext();
    const { server } = useDiscordContext();
    // The Friends page is the Direct Messages home screen
    const showFriends = !showCall && friendsOpen && !server;

    return (
        <main className="relative min-w-0 bg-shear-main">
            {/* The chat stays mounted underneath the call / friends page so
                it keeps its scroll position when you switch back. */}
            <div className={showCall || showFriends ? 'hidden' : 'h-full'}>
                <Channel
                    DateSeparator={CustomDateSeparator}
                    Message={CustomMessage}
                    EmptyPlaceholder={<EmptyChannel />}
                >
                    <Window>
                        <CustomChannelHeader />
                        <MessageList />
                        <MessageInput maxRows={10} />
                    </Window>
                    <MemberList />
                </Channel>
            </div>
            {showCall && <MyCall />}
            {showFriends && <FriendsPage />}
        </main>
    );
}
