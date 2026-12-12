import Link from "next/link";
import { JSX, useEffect, useRef, useState } from "react";
import { CloseIcon } from "../icons";
import { useRouter, useSearchParams } from "next/navigation";
import { UserObject } from "@/models/UserObject";
import { useChatContext } from "stream-chat-react";
import UserRow from "../UserRow";
import { useDiscordContext } from "@/contexts/discordContext";
import { useFriendUsers } from "@/contexts/friendsContext";

type FormState = {
    serverName: string;
    serverImage: string;
    users: UserObject[];
};

const initialState: FormState = {
    serverName: "",
    serverImage: "",
    users: [],
};

export default function CreateServerForm(): JSX.Element {
    const params = useSearchParams();
    const showCreateServerForm = params.get("createServer");
    const dialogRef = useRef<HTMLDialogElement>(null);
    const router = useRouter();

    const { client } = useChatContext();
    const { createServer } = useDiscordContext();
    const users = useFriendUsers();

    const [formData, setFormData] = useState<FormState>(initialState);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (showCreateServerForm && dialogRef.current) {
            dialogRef.current.showModal();
        } else {
            dialogRef.current?.close();
        }
    }, [showCreateServerForm]);

    const previewImage = isUrl(formData.serverImage) ? formData.serverImage : undefined;

    return (
        <dialog
            className="shear-dialog"
            ref={dialogRef}
            onCancel={(event) => {
                event.preventDefault();
                close();
            }}
        >
            <div className="relative shrink-0 px-4 pt-6 text-center">
                <Link
                    href="/"
                    aria-label="Close"
                    className="absolute top-4 right-4 text-shear-muted hover:text-shear-text"
                >
                    <CloseIcon className="h-6 w-6" />
                </Link>
                <h2 className="text-2xl font-bold text-shear-strong">Create your server</h2>
                <p className="mx-auto mt-2 max-w-sm text-sm text-shear-muted">
                    Give your new server a personality with a name and an icon. You can
                    always change it later.
                </p>
            </div>

            <form
                className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 py-5"
                onSubmit={(event) => {
                    event.preventDefault();
                    createClicked();
                }}
            >
                {/* Icon preview */}
                <div className="flex justify-center">
                    {previewImage ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                            src={previewImage}
                            alt="Server icon preview"
                            className="h-20 w-20 rounded-full object-cover"
                        />
                    ) : (
                        <div className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-dashed border-shear-muted text-2xl font-semibold text-shear-muted">
                            {formData.serverName.trim().charAt(0).toUpperCase() || "?"}
                        </div>
                    )}
                </div>

                <div className="flex flex-col gap-2">
                    <label className="labelTitle" htmlFor="serverName">
                        Server Name
                    </label>
                    <input
                        className="shear-input"
                        type="text"
                        id="serverName"
                        name="serverName"
                        placeholder="My awesome server"
                        autoComplete="off"
                        autoFocus
                        value={formData.serverName}
                        onChange={(e) => setFormData({ ...formData, serverName: e.target.value })}
                        required
                    />
                </div>

                <div className="flex flex-col gap-2">
                    <label className="labelTitle" htmlFor="serverImage">
                        Icon URL <span className="font-normal normal-case">(optional)</span>
                    </label>
                    <input
                        className="shear-input"
                        type="url"
                        id="serverImage"
                        name="serverImage"
                        placeholder="https://…"
                        autoComplete="off"
                        value={formData.serverImage}
                        onChange={(e) => setFormData({ ...formData, serverImage: e.target.value })}
                    />
                </div>

                <div className="flex flex-col gap-2">
                    <h3 className="labelTitle">Invite Friends</h3>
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
                    {submitting ? "Creating…" : "Create Server"}
                </button>
            </div>
        </dialog>
    );

    function buttonDisabled(): boolean {
        return submitting || !formData.serverName.trim();
    }

    function close() {
        router.replace("/");
    }

    async function createClicked() {
        if (buttonDisabled()) return;
        setSubmitting(true);
        await createServer(
            client,
            formData.serverName.trim(),
            formData.serverImage.trim(),
            formData.users.map((user) => user.id)
        );
        setSubmitting(false);
        setFormData(initialState);
        close();
    }

    function userChanged(user: UserObject, checked: boolean) {
        setFormData({
            ...formData,
            users: checked
                ? [...formData.users, user]
                : formData.users.filter((thisUser) => thisUser.id !== user.id),
        });
    }
}

function isUrl(path: string): boolean {
    try {
        new URL(path);
        return true;
    } catch {
        return false;
    }
}
