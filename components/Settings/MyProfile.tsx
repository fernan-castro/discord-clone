import { JSX, useRef, useState } from 'react';
import { useUser } from '@clerk/nextjs';
import Avatar from '@/components/Avatar';
import ProfileForm from '@/components/Profile/ProfileForm';
import { displayNameFor } from '@/models/profile';
import { syncProfile } from '@/lib/syncProfile';

const MAX_IMAGE_MB = 10;

/** Settings > My Profile: picture, display name, username, first / last name. */
export default function MyProfile(): JSX.Element | null {
    const { user } = useUser();
    const fileRef = useRef<HTMLInputElement>(null);
    const [uploading, setUploading] = useState(false);
    const [imageError, setImageError] = useState<string>();

    if (!user) return null;

    const displayName = displayNameFor(user);

    async function changeImage(file: File | null) {
        if (!user) return;
        if (file && file.size > MAX_IMAGE_MB * 1024 * 1024) {
            setImageError(`That image is too big. The maximum is ${MAX_IMAGE_MB} MB.`);
            return;
        }
        setUploading(true);
        setImageError(undefined);
        try {
            await user.setProfileImage({ file });
            await user.reload();
            // Copy the new picture to Stream so friends see it
            await syncProfile();
        } catch (err) {
            console.error('[settings] profile image', err);
            setImageError("Couldn't update your picture. Try a different image.");
        } finally {
            setUploading(false);
        }
    }

    return (
        <div className="space-y-8">
            <h2 className="text-xl font-semibold text-shear-strong">My Profile</h2>

            {/* Preview card: how others see you */}
            <div className="overflow-hidden rounded-lg bg-shear-rail">
                <div className="h-20 bg-shear-accent" />
                <div className="flex flex-wrap items-end gap-4 px-4 pb-4">
                    <div className="-mt-10 rounded-full border-[6px] border-shear-rail">
                        <Avatar name={displayName} image={user.hasImage ? user.imageUrl : undefined} size={80} />
                    </div>
                    <div className="min-w-0 flex-1 pb-1">
                        <p className="truncate text-lg font-semibold text-shear-strong">{displayName}</p>
                        <p className="truncate text-sm text-shear-muted">@{user.username}</p>
                    </div>
                    <div className="flex gap-2 pb-1">
                        <button
                            type="button"
                            className="btn-primary py-2"
                            disabled={uploading}
                            onClick={() => fileRef.current?.click()}
                        >
                            {uploading ? 'Uploading…' : 'Change picture'}
                        </button>
                        {user.hasImage && (
                            <button
                                type="button"
                                className="btn-link py-2"
                                disabled={uploading}
                                onClick={() => changeImage(null)}
                            >
                                Remove
                            </button>
                        )}
                    </div>
                </div>
                <input
                    ref={fileRef}
                    type="file"
                    accept="image/png,image/jpeg,image/gif,image/webp"
                    className="hidden"
                    onChange={(event) => {
                        const file = event.target.files?.[0];
                        event.target.value = '';
                        if (file) changeImage(file);
                    }}
                />
            </div>
            {imageError && <p className="text-sm text-shear-red">{imageError}</p>}

            <ProfileForm
                submitLabel="Save Changes"
                showRealName
                onSaved={async () => {
                    await syncProfile();
                }}
            />
        </div>
    );
}
