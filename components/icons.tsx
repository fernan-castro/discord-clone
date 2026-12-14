import { JSX } from "react";

type IconProps = {
    className?: string;
};

// All icons are Heroicons (outline, 24px). They inherit the current text color,
// so size and color them with Tailwind classes, e.g. <Mic className="h-5 w-5" />.
function Icon({ className, paths }: { className: string; paths: string[] }): JSX.Element {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.5}
            stroke="currentColor"
            aria-hidden="true"
            className={className}
        >
            {paths.map((d) => (
                <path key={d} strokeLinecap="round" strokeLinejoin="round" d={d} />
            ))}
        </svg>
    );
}

export function CloseIcon({ className = "h-5 w-5" }: IconProps): JSX.Element {
    return (
        <Icon
            className={className}
            paths={[
            "M6 18 18 6M6 6l12 12",
            ]}
        />
    );
}

export function PersonIcon({ className = "h-5 w-5" }: IconProps): JSX.Element {
    return (
        <Icon
            className={className}
            paths={[
            "M17.982 18.725A7.488 7.488 0 0 0 12 15.75a7.488 7.488 0 0 0-5.982 2.975m11.963 0a9 9 0 1 0-11.963 0m11.963 0A8.966 8.966 0 0 1 12 21a8.966 8.966 0 0 1-5.982-2.275M15 9.75a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z",
            ]}
        />
    );
}

export function ChevronDown({ className = "h-5 w-5" }: IconProps): JSX.Element {
    return (
        <Icon
            className={className}
            paths={[
            "m19.5 8.25-7.5 7.5-7.5-7.5",
            ]}
        />
    );
}

export function ServerBoost({ className = "h-5 w-5" }: IconProps): JSX.Element {
    return (
        <Icon
            className={className}
            paths={[
            "M9.75 3.104v5.714a2.25 2.25 0 0 1-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 0 1 4.5 0m0 0v5.714c0 .597.237 1.17.659 1.591L19.8 15.3M14.25 3.104c.251.023.501.05.75.082M19.8 15.3l-1.57.393A9.065 9.065 0 0 1 12 15a9.065 9.065 0 0 0-6.23-.693L5 14.5m14.8.8 1.402 1.402c1.232 1.232.65 3.318-1.067 3.611A48.309 48.309 0 0 1 12 21c-2.773 0-5.491-.235-8.135-.687-1.718-.293-2.3-2.379-1.067-3.61L5 14.5",
            ]}
        />
    );
}

export function InvitePeople({ className = "h-5 w-5" }: IconProps): JSX.Element {
    return (
        <Icon
            className={className}
            paths={[
            "M18 7.5v3m0 0v3m0-3h3m-3 0h-3m-2.25-4.125a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0ZM3 19.235v-.11a6.375 6.375 0 0 1 12.75 0v.109A12.318 12.318 0 0 1 9.374 21c-2.331 0-4.512-.645-6.374-1.766Z",
            ]}
        />
    );
}

export function Settings({ className = "h-5 w-5" }: IconProps): JSX.Element {
    return (
        <Icon
            className={className}
            paths={[
            "M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.325.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 0 1 1.37.49l1.296 2.247a1.125 1.125 0 0 1-.26 1.431l-1.003.827c-.293.241-.438.613-.43.992a7.723 7.723 0 0 1 0 .255c-.008.378.137.75.43.991l1.004.827c.424.35.534.955.26 1.43l-1.298 2.247a1.125 1.125 0 0 1-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.47 6.47 0 0 1-.22.128c-.331.183-.581.495-.644.869l-.213 1.281c-.09.543-.56.94-1.11.94h-2.594c-.55 0-1.019-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 0 1-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 0 1-1.369-.49l-1.297-2.247a1.125 1.125 0 0 1 .26-1.431l1.004-.827c.292-.24.437-.613.43-.991a6.932 6.932 0 0 1 0-.255c.007-.38-.138-.751-.43-.992l-1.004-.827a1.125 1.125 0 0 1-.26-1.43l1.297-2.247a1.125 1.125 0 0 1 1.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.086.22-.128.332-.183.582-.495.644-.869l.214-1.28Z",
            "M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z",
            ]}
        />
    );
}

export function CreateChannel({ className = "h-5 w-5" }: IconProps): JSX.Element {
    return (
        <Icon
            className={className}
            paths={[
            "M12 9v6m3-3H9m12 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z",
            ]}
        />
    );
}

export function CreateDirectory({ className = "h-5 w-5" }: IconProps): JSX.Element {
    return (
        <Icon
            className={className}
            paths={[
            "M12 10.5v6m3-3H9m4.06-7.19-2.12-2.12a1.5 1.5 0 0 0-1.061-.44H4.5A2.25 2.25 0 0 0 2.25 6v12a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 18V9a2.25 2.25 0 0 0-2.25-2.25h-5.379a1.5 1.5 0 0 1-1.06-.44Z",
            ]}
        />
    );
}

export function SmileyFace({ className = "h-5 w-5" }: IconProps): JSX.Element {
    return (
        <Icon
            className={className}
            paths={[
            "M15.182 15.182a4.5 4.5 0 0 1-6.364 0M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM9.75 9.75c0 .414-.168.75-.375.75S9 10.164 9 9.75 9.168 9 9.375 9s.375.336.375.75Zm-.375 0h.008v.015h-.008V9.75Zm5.625 0c0 .414-.168.75-.375.75s-.375-.336-.375-.75.168-.75.375-.75.375.336.375.75Zm-.375 0h.008v.015h-.008V9.75Z",
            ]}
        />
    );
}

export function NotificationBell({ className = "h-5 w-5" }: IconProps): JSX.Element {
    return (
        <Icon
            className={className}
            paths={[
            "M14.857 17.082a23.848 23.848 0 0 0 5.454-1.31A8.967 8.967 0 0 1 18 9.75V9A6 6 0 0 0 6 9v.75a8.967 8.967 0 0 1-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 0 1-5.714 0m5.714 0a3 3 0 1 1-5.714 0",
            ]}
        />
    );
}

export function Shield({ className = "h-5 w-5" }: IconProps): JSX.Element {
    return (
        <Icon
            className={className}
            paths={[
            "M9 12.75 11.25 15 15 9.75m-3-7.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285Z",
            ]}
        />
    );
}

export function Pen({ className = "h-5 w-5" }: IconProps): JSX.Element {
    return (
        <Icon
            className={className}
            paths={[
            "m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L6.832 19.82a4.5 4.5 0 0 1-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 0 1 1.13-1.897L16.863 4.487Zm0 0L19.5 7.125",
            ]}
        />
    );
}

export function Muted({ className = "h-5 w-5" }: IconProps): JSX.Element {
    return (
        <Icon
            className={className}
            paths={[
            "M17.25 9.75 19.5 12m0 0 2.25 2.25M19.5 12l2.25-2.25M19.5 12l-2.25 2.25m-10.5-6 4.72-4.72a.75.75 0 0 1 1.28.53v15.88a.75.75 0 0 1-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.009 9.009 0 0 1 2.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75Z",
            ]}
        />
    );
}

export function Leave({ className = "h-5 w-5" }: IconProps): JSX.Element {
    return (
        <Icon
            className={className}
            paths={[
            "M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6a2.25 2.25 0 0 0-2.25 2.25v13.5A2.25 2.25 0 0 0 7.5 21h6a2.25 2.25 0 0 0 2.25-2.25V15m3 0 3-3m0 0-3-3m3 3H9",
            ]}
        />
    );
}

export function Plus({ className = "h-5 w-5" }: IconProps): JSX.Element {
    return (
        <Icon
            className={className}
            paths={[
            "M12 4.5v15m7.5-7.5h-15",
            ]}
        />
    );
}

export function Mic({ className = "h-5 w-5" }: IconProps): JSX.Element {
    return (
        <Icon
            className={className}
            paths={[
            "M12 18.75a6 6 0 0 0 6-6v-1.5m-6 7.5a6 6 0 0 1-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 0 1-3-3V4.5a3 3 0 1 1 6 0v8.25a3 3 0 0 1-3 3Z",
            ]}
        />
    );
}

export function Speaker({ className = "h-5 w-5" }: IconProps): JSX.Element {
    return (
        <Icon
            className={className}
            paths={[
            "M19.114 5.636a9 9 0 0 1 0 12.728M16.463 8.288a5.25 5.25 0 0 1 0 7.424M6.75 8.25l4.72-4.72a.75.75 0 0 1 1.28.53v15.88a.75.75 0 0 1-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.009 9.009 0 0 1 2.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75Z",
            ]}
        />
    );
}

export function Hash({ className = "h-5 w-5" }: IconProps): JSX.Element {
    return (
        <Icon
            className={className}
            paths={[
            "M5.25 8.25h15m-16.5 7.5h15m-1.8-13.5-3.9 19.5m-2.1-19.5-3.9 19.5",
            ]}
        />
    );
}

export function VideoCamera({ className = "h-5 w-5" }: IconProps): JSX.Element {
    return (
        <Icon
            className={className}
            paths={[
            "m15.75 10.5 4.72-4.72a.75.75 0 0 1 1.28.53v11.38a.75.75 0 0 1-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 0 0 2.25-2.25v-9a2.25 2.25 0 0 0-2.25-2.25h-9A2.25 2.25 0 0 0 2.25 7.5v9a2.25 2.25 0 0 0 2.25 2.25Z",
            ]}
        />
    );
}

export function PhoneHangUp({ className = "h-5 w-5" }: IconProps): JSX.Element {
    return (
        <Icon
            className={className}
            paths={[
            "M15.75 3.75 18 6m0 0 2.25 2.25M18 6l2.25-2.25M18 6l-2.25 2.25m1.5 13.5c-8.284 0-15-6.716-15-15V4.5A2.25 2.25 0 0 1 4.5 2.25h1.372c.516 0 .966.351 1.091.852l1.106 4.423c.11.44-.054.902-.417 1.173l-1.293.97a1.062 1.062 0 0 0-.38 1.21 12.035 12.035 0 0 0 7.143 7.143c.441.162.928-.004 1.21-.38l.97-1.293a1.125 1.125 0 0 1 1.173-.417l4.423 1.106c.5.125.852.575.852 1.091V19.5a2.25 2.25 0 0 1-2.25 2.25h-2.25Z",
            ]}
        />
    );
}

export function Signal({ className = "h-5 w-5" }: IconProps): JSX.Element {
    return (
        <Icon
            className={className}
            paths={[
            "M9.348 14.652a3.75 3.75 0 0 1 0-5.304m5.304 0a3.75 3.75 0 0 1 0 5.304m-7.425 2.121a6.75 6.75 0 0 1 0-9.546m9.546 0a6.75 6.75 0 0 1 0 9.546M5.106 18.894c-3.808-3.807-3.808-9.98 0-13.788m13.788 0c3.808 3.807 3.808 9.98 0 13.788M12 12h.008v.008H12V12Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z",
            ]}
        />
    );
}

export function Grid({ className = "h-5 w-5" }: IconProps): JSX.Element {
    return (
        <Icon
            className={className}
            paths={[
            "M3.75 6A2.25 2.25 0 0 1 6 3.75h2.25A2.25 2.25 0 0 1 10.5 6v2.25a2.25 2.25 0 0 1-2.25 2.25H6a2.25 2.25 0 0 1-2.25-2.25V6ZM3.75 15.75A2.25 2.25 0 0 1 6 13.5h2.25a2.25 2.25 0 0 1 2.25 2.25V18a2.25 2.25 0 0 1-2.25 2.25H6A2.25 2.25 0 0 1 3.75 18v-2.25ZM13.5 6a2.25 2.25 0 0 1 2.25-2.25H18A2.25 2.25 0 0 1 20.25 6v2.25A2.25 2.25 0 0 1 18 10.5h-2.25a2.25 2.25 0 0 1-2.25-2.25V6ZM13.5 15.75a2.25 2.25 0 0 1 2.25-2.25H18a2.25 2.25 0 0 1 2.25 2.25V18A2.25 2.25 0 0 1 18 20.25h-2.25A2.25 2.25 0 0 1 13.5 18v-2.25Z",
            ]}
        />
    );
}

export function Spotlight({ className = "h-5 w-5" }: IconProps): JSX.Element {
    return (
        <Icon
            className={className}
            paths={[
            "M3.75 3.75v4.5m0-4.5h4.5m-4.5 0L9 9M3.75 20.25v-4.5m0 4.5h4.5m-4.5 0L9 15M20.25 3.75h-4.5m4.5 0v4.5m0-4.5L15 9m5.25 11.25h-4.5m4.5 0v-4.5m0 4.5L15 15",
            ]}
        />
    );
}

export function ChatBubble({ className = "h-5 w-5" }: IconProps): JSX.Element {
    return (
        <Icon
            className={className}
            paths={[
            "M8.625 12a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H8.25m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H12m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 0 1-2.555-.337A5.972 5.972 0 0 1 5.41 20.97a5.969 5.969 0 0 1-.474-.065 4.48 4.48 0 0 0 .978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25Z",
            ]}
        />
    );
}

export function Users({ className = "h-5 w-5" }: IconProps): JSX.Element {
    return (
        <Icon
            className={className}
            paths={[
            "M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 0 1 8.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0 1 11.964-3.07M12 6.375a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0Zm8.25 2.25a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0Z",
            ]}
        />
    );
}

export function Check({ className = "h-5 w-5" }: IconProps): JSX.Element {
    return (
        <Icon
            className={className}
            paths={[
            "m4.5 12.75 6 6 9-13.5",
            ]}
        />
    );
}

export function UserMinus({ className = "h-5 w-5" }: IconProps): JSX.Element {
    return (
        <Icon
            className={className}
            paths={[
            "M22 10.5h-6m-2.25-4.125a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0ZM4 19.235v-.11a6.375 6.375 0 0 1 12.75 0v.109A12.318 12.318 0 0 1 10.374 21c-2.331 0-4.512-.645-6.374-1.766Z",
            ]}
        />
    );
}

export function Reply({ className = "h-5 w-5" }: IconProps): JSX.Element {
    return <Icon className={className} paths={["M9 15 3 9m0 0 6-6M3 9h12a6 6 0 0 1 0 12h-3"]} />;
}

/** Shear's logo: a pair of shears. */
export function ShearLogo({ className = "h-6 w-6" }: IconProps): JSX.Element {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2}
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className={className}
        >
            <circle cx="6" cy="6" r="3" />
            <circle cx="6" cy="18" r="3" />
            <path d="M20 4 8.12 15.88" />
            <path d="M14.47 14.48 20 20" />
            <path d="M8.12 8.12 12 12" />
        </svg>
    );
}
