import { JSX, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown, CloseIcon } from "@/components/icons";
import { menuItems } from "./menuItems";
import ChannelListMenuRow from "./ChannelListMenuRow";

export default function ChannelListTopBar({
    serverName,
    isServer,
}: {
    serverName: string;
    isServer: boolean;
}): JSX.Element {
    const [menuOpen, setMenuOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    // Close the menu when clicking anywhere else
    useEffect(() => {
        if (!menuOpen) return;
        const onClick = (event: MouseEvent) => {
            if (!containerRef.current?.contains(event.target as Node)) setMenuOpen(false);
        };
        document.addEventListener("mousedown", onClick);
        return () => document.removeEventListener("mousedown", onClick);
    }, [menuOpen]);

    if (!isServer) {
        return (
            <div className="flex h-12 w-full shrink-0 items-center border-b border-black/25 px-4 shadow-[0_1px_0_rgba(4,4,5,0.2)]">
                <h2 className="truncate font-semibold text-shear-strong">{serverName}</h2>
            </div>
        );
    }

    return (
        <div className="relative w-full shrink-0" ref={containerRef}>
            <button
                type="button"
                className={`flex h-12 w-full items-center justify-between border-b border-black/25 px-4 shadow-[0_1px_0_rgba(4,4,5,0.2)] transition-colors hover:bg-shear-hover ${
                    menuOpen ? "bg-shear-hover" : ""
                }`}
                onClick={() => setMenuOpen((currentValue) => !currentValue)}
                aria-expanded={menuOpen}
            >
                <h2 className="truncate font-semibold text-shear-strong">{serverName}</h2>
                {menuOpen ? (
                    <CloseIcon className="h-4 w-4 text-shear-text" />
                ) : (
                    <ChevronDown className="h-4 w-4 text-shear-text" />
                )}
            </button>

            {menuOpen && (
                <div className="absolute z-20 w-full px-2.5 pt-2">
                    <div className="w-full rounded-md bg-shear-floating p-1.5 shadow-2xl">
                        {menuItems.map((option) =>
                            option.href ? (
                                <Link
                                    key={option.name}
                                    href={option.href}
                                    className="block w-full"
                                    onClick={() => setMenuOpen(false)}
                                >
                                    <ChannelListMenuRow {...option} />
                                </Link>
                            ) : (
                                <button
                                    key={option.name}
                                    type="button"
                                    className="block w-full"
                                    onClick={() => setMenuOpen(false)}
                                >
                                    <ChannelListMenuRow {...option} />
                                </button>
                            )
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
