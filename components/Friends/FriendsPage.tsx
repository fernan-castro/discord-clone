import { JSX, useState } from 'react';
import { useFriendsContext } from '@/contexts/friendsContext';
import type { FriendProfile } from '@/models/friends';
import Avatar from '@/components/Avatar';
import { ChatBubble, Check, CloseIcon, UserMinus, Users } from '@/components/icons';

type Tab = 'online' | 'all' | 'pending' | 'add';

/** The Friends screen shown on the Direct Messages home, like Discord's. */
export default function FriendsPage(): JSX.Element {
    const { friends, incoming, outgoing, online, loaded } = useFriendsContext();
    const [tab, setTab] = useState<Tab>(incoming.length > 0 ? 'pending' : 'online');

    const onlineFriends = friends.filter((friend) => online[friend.id]);
    const pendingCount = incoming.length;

    return (
        <div className="flex h-full min-h-0 flex-col bg-shear-main">
            <header className="flex h-12 shrink-0 items-center gap-4 overflow-x-auto border-b border-black/25 px-4 shadow-[0_1px_0_rgba(4,4,5,0.2)]">
                <span className="flex shrink-0 items-center gap-2 font-semibold text-shear-strong">
                    <Users className="h-6 w-6 text-shear-faint" />
                    Friends
                </span>
                <span className="h-6 w-px shrink-0 bg-shear-border" />
                <nav className="flex shrink-0 items-center gap-2" aria-label="Friends tabs">
                    <TabButton active={tab === 'online'} onClick={() => setTab('online')}>
                        Online
                    </TabButton>
                    <TabButton active={tab === 'all'} onClick={() => setTab('all')}>
                        All
                    </TabButton>
                    <TabButton active={tab === 'pending'} onClick={() => setTab('pending')}>
                        Pending
                        {pendingCount > 0 && (
                            <span className="ml-1.5 rounded-full bg-shear-red px-1.5 text-xs font-bold text-white">
                                {pendingCount}
                            </span>
                        )}
                    </TabButton>
                    <button
                        type="button"
                        onClick={() => setTab('add')}
                        className={`rounded px-2 py-0.5 text-[15px] font-medium transition-colors ${
                            tab === 'add'
                                ? 'bg-transparent text-shear-green'
                                : 'bg-shear-green text-white hover:bg-shear-green/85'
                        }`}
                    >
                        Add Friend
                    </button>
                </nav>
            </header>

            <div className="min-h-0 flex-1 overflow-y-auto px-6 py-4">
                {tab === 'add' && <AddFriend />}
                {tab === 'online' && (
                    <FriendList
                        title={`Online — ${onlineFriends.length}`}
                        people={onlineFriends}
                        empty={
                            loaded
                                ? friends.length === 0
                                    ? "You don't have any friends yet. Add some with their @username!"
                                    : 'No friends are online right now.'
                                : 'Loading…'
                        }
                        kind="friend"
                    />
                )}
                {tab === 'all' && (
                    <FriendList
                        title={`All friends — ${friends.length}`}
                        people={friends}
                        empty={loaded ? "You don't have any friends yet." : 'Loading…'}
                        kind="friend"
                    />
                )}
                {tab === 'pending' && (
                    <>
                        <FriendList
                            title={`Received — ${incoming.length}`}
                            people={incoming}
                            empty="No friend requests right now."
                            kind="incoming"
                        />
                        <div className="h-6" />
                        <FriendList
                            title={`Sent — ${outgoing.length}`}
                            people={outgoing}
                            empty="You haven't sent any requests."
                            kind="outgoing"
                        />
                    </>
                )}
            </div>
        </div>
    );
}

function TabButton({
    active,
    onClick,
    children,
}: {
    active: boolean;
    onClick: () => void;
    children: React.ReactNode;
}): JSX.Element {
    return (
        <button
            type="button"
            onClick={onClick}
            aria-pressed={active}
            className={`flex items-center rounded px-2 py-0.5 text-[15px] font-medium transition-colors ${
                active
                    ? 'bg-shear-active text-shear-strong'
                    : 'text-shear-muted hover:bg-shear-hover hover:text-shear-text'
            }`}
        >
            {children}
        </button>
    );
}

function FriendList({
    title,
    people,
    empty,
    kind,
}: {
    title: string;
    people: FriendProfile[];
    empty: string;
    kind: 'friend' | 'incoming' | 'outgoing';
}): JSX.Element {
    return (
        <section>
            <h3 className="mb-2 text-xs font-semibold tracking-wide text-shear-muted uppercase">
                {title}
            </h3>
            {people.length === 0 ? (
                <p className="py-6 text-center text-sm text-shear-faint">{empty}</p>
            ) : (
                <ul>
                    {people.map((person) => (
                        <FriendRow key={person.id} person={person} kind={kind} />
                    ))}
                </ul>
            )}
        </section>
    );
}

function FriendRow({
    person,
    kind,
}: {
    person: FriendProfile;
    kind: 'friend' | 'incoming' | 'outgoing';
}): JSX.Element {
    const { online, respond, openDirectMessage } = useFriendsContext();
    const [busy, setBusy] = useState(false);
    const isOnline = !!online[person.id];

    const run = async (action: () => Promise<void>) => {
        setBusy(true);
        try {
            await action();
        } finally {
            setBusy(false);
        }
    };

    const subtitle =
        kind === 'incoming'
            ? 'Incoming friend request'
            : kind === 'outgoing'
              ? 'Outgoing friend request'
              : isOnline
                ? 'Online'
                : 'Offline';

    return (
        <li className="group flex items-center gap-3 border-t border-shear-border/60 px-2 py-2.5 transition-colors first:border-t-0 hover:rounded-lg hover:border-transparent hover:bg-shear-hover [&:hover+li]:border-transparent">
            <div
                className={`relative shrink-0 ${kind === 'friend' && isOnline ? 'online-icon online-icon--main' : ''}`}
            >
                <Avatar name={person.name} image={person.image} size={36} />
            </div>
            <div className="min-w-0 flex-1">
                <p className="truncate leading-tight">
                    <span className="font-semibold text-shear-strong">{person.name}</span>
                    {person.username && (
                        <span className="ml-1.5 hidden text-sm text-shear-muted group-hover:inline">
                            @{person.username}
                        </span>
                    )}
                </p>
                <p className="truncate text-xs text-shear-muted">{subtitle}</p>
            </div>

            <div className="flex shrink-0 items-center gap-2">
                {kind === 'friend' && (
                    <>
                        <RoundButton
                            label="Message"
                            disabled={busy}
                            onClick={() => run(() => openDirectMessage(person.id))}
                        >
                            <ChatBubble className="h-5 w-5" />
                        </RoundButton>
                        <RoundButton
                            label="Remove friend"
                            danger
                            disabled={busy}
                            onClick={() => {
                                if (window.confirm(`Remove ${person.name} from your friends?`)) {
                                    run(() => respond('remove', person.id));
                                }
                            }}
                        >
                            <UserMinus className="h-5 w-5" />
                        </RoundButton>
                    </>
                )}
                {kind === 'incoming' && (
                    <>
                        <RoundButton
                            label="Accept"
                            success
                            disabled={busy}
                            onClick={() => run(() => respond('accept', person.id))}
                        >
                            <Check className="h-5 w-5" />
                        </RoundButton>
                        <RoundButton
                            label="Ignore"
                            danger
                            disabled={busy}
                            onClick={() => run(() => respond('decline', person.id))}
                        >
                            <CloseIcon className="h-5 w-5" />
                        </RoundButton>
                    </>
                )}
                {kind === 'outgoing' && (
                    <RoundButton
                        label="Cancel request"
                        danger
                        disabled={busy}
                        onClick={() => run(() => respond('cancel', person.id))}
                    >
                        <CloseIcon className="h-5 w-5" />
                    </RoundButton>
                )}
            </div>
        </li>
    );
}

function RoundButton({
    label,
    onClick,
    disabled,
    danger,
    success,
    children,
}: {
    label: string;
    onClick: () => void;
    disabled?: boolean;
    danger?: boolean;
    success?: boolean;
    children: React.ReactNode;
}): JSX.Element {
    const hover = danger
        ? 'hover:text-shear-red'
        : success
          ? 'hover:text-shear-green'
          : 'hover:text-shear-strong';
    return (
        <button
            type="button"
            title={label}
            aria-label={label}
            onClick={onClick}
            disabled={disabled}
            className={`flex h-9 w-9 items-center justify-center rounded-full bg-shear-sidebar text-shear-muted transition-colors group-hover:bg-shear-rail disabled:opacity-50 ${hover}`}
        >
            {children}
        </button>
    );
}

function AddFriend(): JSX.Element {
    const { sendRequest } = useFriendsContext();
    const [username, setUsername] = useState('');
    const [sending, setSending] = useState(false);
    const [result, setResult] = useState<{ ok: boolean; message: string }>();

    async function submit(event: React.FormEvent) {
        event.preventDefault();
        if (!username.trim() || sending) return;
        setSending(true);
        const response = await sendRequest(username);
        setResult(response);
        if (response.ok) setUsername('');
        setSending(false);
    }

    return (
        <section className="max-w-2xl">
            <h2 className="text-base font-semibold text-shear-strong uppercase">Add Friend</h2>
            <p className="mt-1 text-sm text-shear-muted">
                You can add friends with their Shear username.
            </p>
            <form
                onSubmit={submit}
                className={`mt-4 flex items-center gap-2 rounded-lg border bg-shear-rail py-2 pr-2 pl-3 transition-colors focus-within:border-shear-accent ${
                    result
                        ? result.ok
                            ? 'border-shear-green'
                            : 'border-shear-red'
                        : 'border-black/40'
                }`}
            >
                <span className="text-shear-faint">@</span>
                <input
                    className="min-w-0 flex-1 bg-transparent py-1.5 text-[15px] text-shear-text outline-none placeholder:text-shear-faint"
                    type="text"
                    placeholder="username"
                    autoComplete="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    autoFocus
                    value={username}
                    onChange={(e) => {
                        setUsername(e.target.value.replace(/\s/g, ''));
                        setResult(undefined);
                    }}
                />
                <button type="submit" className="btn-primary py-2 text-sm" disabled={!username.trim() || sending}>
                    {sending ? 'Sending…' : 'Send Friend Request'}
                </button>
            </form>
            {result && (
                <p
                    role="status"
                    className={`mt-2 text-sm ${result.ok ? 'text-shear-green' : 'text-shear-red'}`}
                >
                    {result.message}
                </p>
            )}
        </section>
    );
}
