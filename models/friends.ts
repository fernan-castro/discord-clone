/** User ids, as stored in Clerk private metadata. */
export type FriendsData = {
    /** Accepted friends */
    friends: string[];
    /** Requests other people sent to me */
    incoming: string[];
    /** Requests I sent that are still waiting */
    outgoing: string[];
};

export type FriendProfile = {
    id: string;
    /** Display name */
    name: string;
    username?: string;
    image?: string;
};

/** What GET /api/friends returns. */
export type FriendsResponse = {
    friends: FriendProfile[];
    incoming: FriendProfile[];
    outgoing: FriendProfile[];
};

export type FriendAction =
    | { action: 'request'; username: string }
    | { action: 'accept' | 'decline' | 'cancel' | 'remove'; userId: string };
