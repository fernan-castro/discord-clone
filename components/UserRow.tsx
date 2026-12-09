import { UserObject } from "@/models/UserObject";
import { JSX } from "react";
import Avatar from "./Avatar";

export default function UserRow({
    user,
    checked,
    userChanged,
}: {
    user: UserObject;
    checked: boolean;
    userChanged: (user: UserObject, checked: boolean) => void;
}): JSX.Element {
    const inputId = `user-${user.id}`;

    return (
        <label
            htmlFor={inputId}
            className="flex w-full cursor-pointer items-center gap-3 rounded px-2 py-1.5 transition-colors hover:bg-shear-hover"
        >
            <div className={`relative ${user.online ? "online-icon" : ""}`}>
                <Avatar name={user.name} image={user.image} size={32} />
            </div>
            <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium text-shear-text">{user.name}</span>
                {user.username && (
                    <span className="block truncate text-xs text-shear-muted">@{user.username}</span>
                )}
                <span className="block text-xs text-shear-faint">
                    {user.online
                        ? "Online"
                        : user.lastOnline
                          ? `Last online ${new Date(user.lastOnline).toLocaleDateString("en-US", {
                                dateStyle: "medium",
                            })}`
                          : "Offline"}
                </span>
            </span>
            <input
                id={inputId}
                type="checkbox"
                checked={checked}
                onChange={(event) => userChanged(user, event.target.checked)}
            />
        </label>
    );
}
