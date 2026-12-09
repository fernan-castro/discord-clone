import { useEffect } from 'react';
import { useClient } from '@/hooks/useClient';
// import { APIKey } from '@clerk/backend';
import { User } from 'stream-chat';
import { 
    Chat, 
    Channel, 
    ChannelList, 
    ChannelHeader, 
    MessageList, 
    MessageInput, 
    Thread, 
    Window } from 'stream-chat-react';
// weird fix here from AI, idk what it is, its for line 16
// @ts-ignore: CSS side-effect import lacks type declarations
import 'stream-chat-react/dist/css/v2/index.css';
import ServerList from './serverList/serverList';
import { CustomChannelList } from './ChannelList/CustomChannelList';
import CustomDateSeparator from './MessageList/CustomDateSeparator/CustomDateSeparator';
import CustomChannelHeader from './MessageList/CustomChannelHeader/CustomChannelHeader';
import CustomMessage from './MessageList/CustomMessage/CustomMessage';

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

    const filters = {
        type: 'messaging',
        members: { $in: [user.id]},
    };

    const sort = { last_message_at: -1 as const };

    // // 2. TEMPORARY: Create a channel so you have something to see
    // useEffect(() => {
    //     if (!chatClient) return;

    //     const createTestChannel = async () => {
    //         const channel = chatClient.channel('messaging', 'general-chat', {
    //             members: [user.id], // You must include yourself!
    //             name: 'General Chat',
    //         } as any);
            
    //         // .watch() creates the channel if it doesn't exist and subscribes to updates
    //         await channel.watch();
    //     };

    //     createTestChannel();
    // }, [chatClient, user.id]);

    if (!chatClient) {
        return <div> Error, please try again later. </div>
    }

    return (
        <Chat client={chatClient} theme='str-chat__theme-light'>
            <section className='flex h-screen w-screen layout'>
                <ServerList></ServerList>
                {/* 1. Sidebar */}
                <ChannelList List={CustomChannelList} filters={filters} sort={sort}/>

                {/* 2. Main chat area */}
                <div>
                    <Channel
                        DateSeparator={CustomDateSeparator} 
                        HeaderComponent={CustomChannelHeader}
                        Message={CustomMessage}
                    >
                        <Window>
                            <ChannelHeader />
                            <MessageList />
                            <MessageInput />
                        </Window>
                        <Thread/>
                    </Channel>
                </div>
            </section>
        </Chat>
    )
}