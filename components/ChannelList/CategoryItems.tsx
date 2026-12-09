import { JSX, useState } from "react";
import { ChevronDown, Plus } from "../icons";
import Link from "next/link";

type CategoryItemProps = {
    category: string;
    /** Link that opens the "create channel" dialog. No link = no + button. */
    createHref?: string;
    children: React.ReactNode;
};

export default function CategoryItem({
    category,
    createHref,
    children,
}: CategoryItemProps): JSX.Element {
    const [isOpen, setIsOpen] = useState(true);

    return (
        <div className="mb-4">
            <div className="group flex items-center pr-2 pl-0.5 text-shear-faint">
                <button
                    type="button"
                    className="flex min-w-0 flex-1 items-center gap-0.5 py-1.5 text-left transition-colors hover:text-shear-text"
                    onClick={() => setIsOpen((currentValue) => !currentValue)}
                    aria-expanded={isOpen}
                >
                    <ChevronDown
                        className={`h-3 w-3 shrink-0 transition-transform duration-200 ${
                            isOpen ? "" : "-rotate-90"
                        }`}
                    />
                    <span className="truncate text-xs font-semibold tracking-wide uppercase">
                        {category}
                    </span>
                </button>
                {createHref && (
                    <Link
                        className="rounded p-0.5 transition-colors hover:text-shear-text"
                        href={createHref}
                        title="Create channel"
                        aria-label={`Create channel in ${category}`}
                    >
                        <Plus className="h-4 w-4" />
                    </Link>
                )}
            </div>
            {isOpen && <div className="space-y-0.5">{children}</div>}
        </div>
    );
}
