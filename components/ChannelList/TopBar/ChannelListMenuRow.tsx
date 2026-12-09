import { JSX } from "react";
import { ListRowElement } from "./menuItems";

export default function ChannelListMenuRow({
    name,
    icon,
    bottomBorder = true,
    purple = false,
    red = false,
    reverseOrder = false,
}: ListRowElement): JSX.Element {
    const colors = red
        ? "text-shear-red hover:bg-shear-red hover:text-white"
        : purple
          ? "text-[#949cf7] hover:bg-shear-accent hover:text-white"
          : "text-shear-muted hover:bg-shear-accent hover:text-white";

    return (
        <>
            <span
                className={`flex ${
                    reverseOrder ? "flex-row-reverse" : ""
                } items-center justify-between rounded-sm px-2 py-1.5 text-left transition-colors duration-100 ${colors}`}
            >
                <span className="text-sm font-medium">{name}</span>
                <span className="h-[18px] w-[18px]">{icon}</span>
            </span>
            {bottomBorder && <span className="mx-1 my-1 block h-px bg-shear-border/60" />}
        </>
    );
}
