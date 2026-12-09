import { JSX } from 'react';
import { ShearLogo } from './icons';

export default function FullScreenLoader({
    message,
    spinning = true,
}: {
    message?: string;
    spinning?: boolean;
}): JSX.Element {
    return (
        <main className="flex h-full flex-col items-center justify-center gap-5 bg-shear-rail text-shear-muted">
            <div
                className={`flex h-16 w-16 items-center justify-center rounded-2xl bg-shear-accent text-white ${
                    spinning ? 'animate-pulse' : ''
                }`}
            >
                <ShearLogo className="h-9 w-9" />
            </div>
            {message && <p className="text-sm font-medium">{message}</p>}
        </main>
    );
}
