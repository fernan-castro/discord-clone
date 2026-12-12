import { JSX, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useChatContext } from "stream-chat-react";
import { useDiscordContext } from "@/contexts/discordContext";
import { useFriendsContext } from "@/contexts/friendsContext";
import Avatar from "@/components/Avatar";
import { CloseIcon } from "@/components/icons";

type Status = "idle" | "sending" | "invited" | "error";

/**
 * "Invite People" from the server menu (opened with ?invite=true).
 * Lists your friends; inviting one adds them to every text and voice
 * channel of the server (see /api/servers/invite).
 */
export default function InviteDialog(): JSX.Element {
    const params = useSearchParams();
    const open = params.get("invite") === "true";
    const dialogRef = useRef<HTMLDialogElement>(null);
    const router = useRouter();
    const { client } = useChatContext();
    const { server, serverMemberIds, changeServer } = useDiscordContext();
    const { friends, online } = useFriendsContext();
    const [status, setStatus] = useState<Record<string, Status>>({});
    const [error, setError] = useState<string>();

    useEffect(() => {
        if (open && dialogRef.current) dialogRef.current.showModal();
        else dialogRef.current?.close();
    }, [open]);

    const close = () => {
        setStatus({});
        setError(undefined);
        router.replace("/");
    };

    async function invite(userId: string) {
        if (!server) return;
        setStatus((current) => ({ ...current, [userId]: "sending" }));
        setError(undefined);
        const response = await fetch("/api/servers/invite", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ serverName: server.name, userIds: [userId] }),
        });
        if (response.ok) {
            setStatus((current) => ({ ...current, [userId]: "invited" }));
            // Reload the server's channels so the member list is up to date
            changeServer(server, client);
        } else {
            const result = await response.json().catch(() => ({}));
            setStatus((current) => ({ ...current, [userId]: "error" }));
            setError(result.error || "Couldn't invite them. Please try again.");
        }
    }

    // People you can still invite are listed first
    const sorted = [...friends].sort(
        (a, b) => Number(serverMemberIds.includes(a.id)) - Number(serverMemberIds.includes(b.id))
    );

    return (
        <dialog
            className="shear-dialog"
            ref={dialogRef}
            onCancel={(event) => {
                event.preventDefault();
                close();
            }}
        >
            <div className="flex shrink-0 items-start justify-between px-4 pt-4">
                <div>
                    <h2 className="text-xl font-semibold text-shear-strong">Invite friends</h2>
                    {server && <p className="mt-0.5 text-xs text-shear-muted">to {server.name}</p>}
                </div>
                <Link href="/" aria-label="Close" className="text-shear-muted hover:text-shear-text">
                    <CloseIcon className="h-6 w-6" />
                </Link>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
                {friends.length === 0 ? (
                    <p className="py-6 text-center text-sm text-shear-faint">
                        No friends yet. Add some from the Friends page (click the Shear logo, top left).
                    </p>
                ) : (
                    <ul className="space-y-0.5">
                        {sorted.map((friend) => {
                            const isMember = serverMemberIds.includes(friend.id);
                            const state = status[friend.id] ?? "idle";
                            return (
                                <li
                                    key={friend.id}
                                    className="flex items-center gap-3 rounded px-2 py-2 hover:bg-shear-hover"
                                >
                                    <div className={`relative ${online[friend.id] ? "online-icon online-icon--main" : ""}`}>
                                        <Avatar name={friend.name} image={friend.image} size={32} />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-sm font-medium text-shear-text">{friend.name}</p>
                                        {friend.username && (
                                            <p className="truncate text-xs text-shear-muted">@{friend.username}</p>
                                        )}
                                    </div>
                                    {isMember || state === "invited" ? (
                                        <span className="px-3 text-sm text-shear-faint">
                                            {state === "invited" ? "Invited" : "In server"}
                                        </span>
                                    ) : (
                                        <button
                                            type="button"
                                            className="rounded-[3px] border border-shear-green px-4 py-1.5 text-sm font-medium text-shear-text transition-colors hover:bg-shear-green disabled:opacity-50"
                                            disabled={state === "sending"}
                                            onClick={() => invite(friend.id)}
                                        >
                                            {state === "sending" ? "Inviting…" : "Invite"}
                                        </button>
                                    )}
                                </li>
                            );
                        })}
                    </ul>
                )}
                {error && (
                    <p role="alert" className="mt-3 rounded bg-shear-red/15 px-3 py-2 text-sm text-shear-red">
                        {error}
                    </p>
                )}
            </div>

            <div className="flex shrink-0 items-center justify-end gap-2 bg-shear-sidebar p-4">
                <button type="button" className="btn-primary" onClick={close}>
                    Done
                </button>
            </div>
        </dialog>
    );
}
