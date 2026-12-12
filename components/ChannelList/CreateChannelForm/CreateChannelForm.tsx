import { CloseIcon, Hash, Speaker } from "@/components/icons";
import UserRow from "@/components/UserRow";
import { useDiscordContext } from "@/contexts/discordContext";
import { UserObject } from "@/models/UserObject";
import { useFriendUsers } from "@/contexts/friendsContext";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { JSX, useEffect, useRef, useState } from "react";
import { useChatContext } from "stream-chat-react";
import { useStreamVideoClient } from "@stream-io/video-react-sdk";

type ChannelType = "text" | "voice";

type FormState = {
    channelType: ChannelType;
    channelName: string;
    category: string;
    users: UserObject[];
};

export default function CreateChannelForm(): JSX.Element {
    const params = useSearchParams();
    const showCreateChannelForm = params.get("createChannel");
    const typeParam: ChannelType = params.get("type") === "voice" ? "voice" : "text";
    const categoryParam = params.get("category") ?? "";

    const dialogRef = useRef<HTMLDialogElement>(null);
    const router = useRouter();
    const { client } = useChatContext();
    const videoClient = useStreamVideoClient();
    const { server, createChannel, createCall } = useDiscordContext();
    const users = useFriendUsers();

    const [formData, setFormData] = useState<FormState>({
        channelType: typeParam,
        channelName: "",
        category: categoryParam,
        users: [],
    });
    const [submitting, setSubmitting] = useState(false);

    // Open / close the dialog based on the URL (?createChannel=true)
    useEffect(() => {
        if (showCreateChannelForm && dialogRef.current) {
            dialogRef.current.showModal();
        } else {
            dialogRef.current?.close();
        }
    }, [showCreateChannelForm]);

    // Reset the form every time it is opened, with the type / category from the link
    const [openedWith, setOpenedWith] = useState<string | null>(null);
    const openKey = showCreateChannelForm ? `${typeParam}|${categoryParam}` : null;
    if (openKey !== openedWith) {
        setOpenedWith(openKey);
        if (openKey) {
            setFormData({ channelType: typeParam, channelName: "", category: categoryParam, users: [] });
        }
    }

    const isVoice = formData.channelType === "voice";

    return (
        <dialog
            className="shear-dialog"
            ref={dialogRef}
            onCancel={(event) => {
                // Esc key: close through the router so the URL stays in sync
                event.preventDefault();
                close();
            }}
        >
            <div className="flex shrink-0 items-start justify-between px-4 pt-4">
                <div>
                    <h2 className="text-xl font-semibold text-shear-strong">Create Channel</h2>
                    {server && (
                        <p className="mt-0.5 text-xs text-shear-muted">in {server.name}</p>
                    )}
                </div>
                <Link href="/" aria-label="Close" className="text-shear-muted hover:text-shear-text">
                    <CloseIcon className="h-6 w-6" />
                </Link>
            </div>

            <form
                className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 py-5"
                onSubmit={(event) => {
                    event.preventDefault();
                    createClicked();
                }}
            >
                <fieldset className="flex flex-col gap-2">
                    <legend className="labelTitle mb-2">Channel Type</legend>
                    <TypeOption
                        value="text"
                        checked={!isVoice}
                        title="Text"
                        description="Send messages, images, GIFs, emoji and more"
                        icon={<Hash className="h-6 w-6" />}
                        onChange={() => setFormData({ ...formData, channelType: "text" })}
                    />
                    <TypeOption
                        value="voice"
                        checked={isVoice}
                        title="Voice"
                        description="Hang out together with voice, video and screen share"
                        icon={<Speaker className="h-6 w-6" />}
                        onChange={() => setFormData({ ...formData, channelType: "voice" })}
                    />
                </fieldset>

                <div className="flex flex-col gap-2">
                    <label className="labelTitle" htmlFor="channelName">
                        Channel Name
                    </label>
                    <div className="flex items-center rounded-[3px] bg-shear-rail pl-3 text-shear-muted">
                        {isVoice ? <Speaker className="h-4 w-4" /> : <Hash className="h-4 w-4" />}
                        <input
                            className="shear-input"
                            type="text"
                            id="channelName"
                            name="channelName"
                            placeholder="new-channel"
                            autoComplete="off"
                            autoFocus
                            value={formData.channelName}
                            onChange={(e) => setFormData({ ...formData, channelName: e.target.value })}
                        />
                    </div>
                </div>

                {!isVoice && (
                    <div className="flex flex-col gap-2">
                        <label className="labelTitle" htmlFor="category">
                            Category
                        </label>
                        <input
                            className="shear-input"
                            type="text"
                            id="category"
                            name="category"
                            placeholder="Text Channels"
                            autoComplete="off"
                            value={formData.category}
                            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                        />
                    </div>
                )}

                <div className="flex flex-col gap-2">
                    <h3 className="labelTitle">Add Members</h3>
                    <div className="max-h-48 overflow-y-auto rounded-[3px] bg-shear-sidebar px-2 py-1">
                        {users.map((user) => (
                            <UserRow
                                key={user.id}
                                user={user}
                                checked={formData.users.some((u) => u.id === user.id)}
                                userChanged={userChanged}
                            />
                        ))}
                        {users.length === 0 && (
                            <p className="py-2 text-sm text-shear-faint">No friends yet. Add some from the Friends page (click the Shear logo, top left).</p>
                        )}
                    </div>
                </div>
            </form>

            <div className="flex shrink-0 items-center justify-end gap-2 bg-shear-sidebar p-4">
                <Link href="/" className="btn-link">
                    Cancel
                </Link>
                <button
                    type="button"
                    disabled={buttonDisabled()}
                    className="btn-primary"
                    onClick={createClicked}
                >
                    {submitting ? "Creating…" : "Create Channel"}
                </button>
            </div>
        </dialog>
    );

    function buttonDisabled(): boolean {
        if (submitting || !formData.channelName.trim()) return true;
        if (isVoice) return !server || !videoClient;
        return !formData.category.trim();
    }

    function userChanged(user: UserObject, checked: boolean) {
        setFormData({
            ...formData,
            users: checked
                ? [...formData.users, user]
                : formData.users.filter((thisUser) => thisUser.id !== user.id),
        });
    }

    function close() {
        router.replace("/");
    }

    async function createClicked() {
        if (buttonDisabled()) return;
        setSubmitting(true);
        const userIds = formData.users.map((user) => user.id);
        const name = formData.channelName.trim();

        if (isVoice && server && videoClient) {
            await createCall(videoClient, server, name, userIds);
        } else {
            await createChannel(client, name.toLowerCase().replace(/\s+/g, "-"), formData.category.trim(), userIds);
        }
        setSubmitting(false);
        close();
    }
}

function TypeOption({
    value,
    checked,
    title,
    description,
    icon,
    onChange,
}: {
    value: ChannelType;
    checked: boolean;
    title: string;
    description: string;
    icon: React.ReactNode;
    onChange: () => void;
}): JSX.Element {
    return (
        <label
            className={`flex cursor-pointer items-center gap-3 rounded-[3px] px-3 py-2.5 transition-colors ${
                checked ? "bg-shear-active" : "bg-shear-sidebar hover:bg-shear-hover"
            }`}
        >
            <span className="text-shear-muted">{icon}</span>
            <span className="flex-1">
                <span className="block font-medium text-shear-strong">{title}</span>
                <span className="block text-sm text-shear-muted">{description}</span>
            </span>
            <input type="radio" name="channelType" value={value} checked={checked} onChange={onChange} />
        </label>
    );
}
