import { JSX, useState } from "react";

/**
 * Hover label for items in the server rail. It uses fixed positioning so the
 * scrollable rail does not cut it off.
 */
export function useRailTooltip(label: string): {
    handlers: {
        onMouseEnter: (event: React.MouseEvent<HTMLElement>) => void;
        onMouseLeave: () => void;
        onFocus: (event: React.FocusEvent<HTMLElement>) => void;
        onBlur: () => void;
    };
    tooltip: JSX.Element | null;
} {
    const [top, setTop] = useState<number | null>(null);

    const show = (element: HTMLElement) => {
        const rect = element.getBoundingClientRect();
        setTop(rect.top + rect.height / 2);
    };
    const hide = () => setTop(null);

    return {
        handlers: {
            onMouseEnter: (event) => show(event.currentTarget),
            onMouseLeave: hide,
            onFocus: (event) => show(event.currentTarget),
            onBlur: hide,
        },
        tooltip:
            top === null ? null : (
                <span role="tooltip" className="server-tooltip" style={{ top }}>
                    {label}
                </span>
            ),
    };
}
