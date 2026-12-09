import { JSX, useEffect, useRef } from 'react';
import { CloseIcon } from '@/components/icons';
import { syncProfile } from '@/lib/syncProfile';
import ProfileForm from './ProfileForm';

/** Dialog to change your username and display name. */
export default function EditProfileDialog({
    open,
    onClose,
}: {
    open: boolean;
    onClose: () => void;
}): JSX.Element {
    const dialogRef = useRef<HTMLDialogElement>(null);

    useEffect(() => {
        if (open) dialogRef.current?.showModal();
        else dialogRef.current?.close();
    }, [open]);

    return (
        <dialog
            ref={dialogRef}
            className="shear-dialog"
            onCancel={(event) => {
                event.preventDefault();
                onClose();
            }}
        >
            <div className="flex items-start justify-between px-4 pt-4">
                <h2 className="text-xl font-semibold text-shear-strong">Edit Profile</h2>
                <button
                    type="button"
                    aria-label="Close"
                    className="text-shear-muted hover:text-shear-text"
                    onClick={onClose}
                >
                    <CloseIcon className="h-6 w-6" />
                </button>
            </div>
            <div className="px-4 pt-4 pb-5">
                {/* Mount the form only while open, so it starts from your current profile */}
                {open && (
                    <ProfileForm
                        submitLabel="Save"
                        onCancel={onClose}
                        onSaved={async () => {
                            // Copy the new names to Stream; chat updates by itself
                            await syncProfile();
                            onClose();
                        }}
                    />
                )}
            </div>
        </dialog>
    );
}
