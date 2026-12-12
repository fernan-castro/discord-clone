'use client';

import { createContext, useCallback, useContext, useState } from 'react';

const STORAGE_KEY = 'shear-member-list-open';

type MemberListState = {
    /** Is the member list on the right side of text channels shown? */
    open: boolean;
    toggle: () => void;
};

const MemberListContext = createContext<MemberListState>({ open: true, toggle: () => {} });

/** Remembers whether the member list is shown (also after a reload). */
export function MemberListContextProvider({ children }: { children: React.ReactNode }) {
    // The chat UI only renders in the browser, so localStorage is available here
    const [open, setOpen] = useState(
        () => typeof window === 'undefined' || window.localStorage.getItem(STORAGE_KEY) !== 'false'
    );

    const toggle = useCallback(() => {
        setOpen((current) => {
            window.localStorage.setItem(STORAGE_KEY, String(!current));
            return !current;
        });
    }, []);

    return <MemberListContext.Provider value={{ open, toggle }}>{children}</MemberListContext.Provider>;
}

export const useMemberListContext = () => useContext(MemberListContext);
