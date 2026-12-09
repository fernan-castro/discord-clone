import { JSX } from "react";
import { DateSeparatorProps } from "stream-chat-react";

export default function CustomDateSeparator(props: DateSeparatorProps): JSX.Element {
    const { date } = props;

    return (
        <div className="mx-4 my-4 flex items-center gap-2" role="separator">
            <div className="h-px flex-1 bg-shear-border" />
            <span className="text-xs font-semibold text-shear-faint">
                {date.toLocaleDateString("en-US", { dateStyle: "long" })}
            </span>
            <div className="h-px flex-1 bg-shear-border" />
        </div>
    );
}
