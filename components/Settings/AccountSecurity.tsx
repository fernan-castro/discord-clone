import { JSX } from 'react';
import { UserProfile } from '@clerk/nextjs';

/**
 * Settings > Account & Security: emails, password, Google and signed-in
 * devices. This is Clerk's own component (it handles verification codes and
 * the "confirm it's you" step), styled to match Shear.
 *
 * Name, picture and username are edited in My Profile instead, and deleting
 * the account is hidden for now (it would leave your chat data behind), so
 * those parts of Clerk's component are hidden with CSS in globals.css
 * (.shear-account).
 */
export default function AccountSecurity(): JSX.Element {
    return (
        <div className="space-y-6">
            <h2 className="text-xl font-semibold text-shear-strong">Account &amp; Security</h2>
            <div className="shear-account">
                <UserProfile
                    routing="hash"
                    appearance={{
                        variables: {
                            colorPrimary: '#5865f2',
                            colorBackground: '#2b2d31',
                            colorText: '#f2f3f5',
                            colorTextSecondary: '#b5bac1',
                            colorInputBackground: '#1e1f22',
                            colorInputText: '#dbdee1',
                            colorNeutral: '#dbdee1',
                            colorDanger: '#f23f43',
                            borderRadius: '0.375rem',
                        },
                        elements: {
                            rootBox: { width: '100%' },
                            cardBox: { width: '100%', maxWidth: '100%', boxShadow: 'none', border: 'none' },
                        },
                    }}
                />
            </div>
        </div>
    );
}
