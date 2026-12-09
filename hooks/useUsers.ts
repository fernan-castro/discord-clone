import { useEffect, useState } from 'react';
import { useChatContext } from 'stream-chat-react';
import { UserObject } from '@/models/UserObject';

/** All Stream users except admins, for "add members" lists. */
export function useUsers(): UserObject[] {
    const { client } = useChatContext();
    const [users, setUsers] = useState<UserObject[]>([]);

    useEffect(() => {
        let cancelled = false;
        client
            .queryUsers({}, { name: 1 }, { limit: 100 })
            .then((response) => {
                if (cancelled) return;
                setUsers(
                    response.users
                        .filter((user) => user.role !== 'admin')
                        .map((user) => ({
                            id: user.id,
                            name: user.name ?? user.username ?? user.id,
                            username: user.username,
                            image: user.image as string | undefined,
                            online: user.online,
                            lastOnline: user.last_active,
                        }))
                );
            })
            .catch((err) => console.error('[useUsers]', err));

        return () => {
            cancelled = true;
        };
    }, [client]);

    return users;
}
