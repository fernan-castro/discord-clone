import { JSX, useState } from 'react';

const COLORS = ['#5865f2', '#3ba55c', '#faa61a', '#ed4245', '#eb459e', '#1abc9c', '#9b59b6'];

/**
 * Round user picture. Falls back to a colored circle with the first letter of
 * the name when there is no image. Uses a plain <img> because user / server
 * images can come from any website, which next/image would refuse.
 */
export default function Avatar({
    name,
    image,
    size = 32,
    className = '',
}: {
    name?: string;
    image?: string;
    size?: number;
    className?: string;
}): JSX.Element {
    const label = name || '?';
    // If the image fails to load, fall back to the letter avatar.
    const [failedImage, setFailedImage] = useState<string>();

    if (image && image !== failedImage) {
        return (
            // eslint-disable-next-line @next/next/no-img-element
            <img
                src={image}
                alt={label}
                width={size}
                height={size}
                style={{ width: size, height: size }}
                className={`shrink-0 rounded-full object-cover ${className}`}
                onError={() => setFailedImage(image)}
            />
        );
    }

    const color = COLORS[hash(label) % COLORS.length];
    return (
        <span
            aria-label={label}
            style={{ width: size, height: size, backgroundColor: color, fontSize: size * 0.42 }}
            className={`flex shrink-0 select-none items-center justify-center rounded-full font-semibold uppercase text-white ${className}`}
        >
            {label.charAt(0)}
        </span>
    );
}

function hash(text: string): number {
    let value = 0;
    for (let i = 0; i < text.length; i++) {
        value = (value * 31 + text.charCodeAt(i)) >>> 0;
    }
    return value;
}
