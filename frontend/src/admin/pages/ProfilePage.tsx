import { ChangeEvent, FormEvent, useEffect, useRef, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Camera, KeyRound, Loader2, Save, Trash2, UserRound } from 'lucide-react';
import { adminApi } from '../lib/api';
import { useAuth } from '../contexts/AuthContext';
import { getErrorMessage } from '../lib/editor-utils';

type ProfileFormState = {
  name: string;
  email: string;
  profile_image: string;
};

type PasswordFormState = {
  current_password: string;
  new_password: string;
  confirm_password: string;
};

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const [profileForm, setProfileForm] = useState<ProfileFormState>({
    name: '',
    email: '',
    profile_image: '',
  });
  const [passwords, setPasswords] = useState<PasswordFormState>({
    current_password: '',
    new_password: '',
    confirm_password: '',
  });
  const [profileMessage, setProfileMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [passwordMessage, setPasswordMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  useEffect(() => {
    if (!user) {
      return;
    }

    setProfileForm({
      name: user.name || '',
      email: user.email || '',
      profile_image: user.profile_image || '',
    });
  }, [user]);

  const profileMutation = useMutation({
    mutationFn: (payload: ProfileFormState) => adminApi.updateProfile(payload),
    onSuccess: async () => {
      await refreshUser();
      setProfileMessage({ type: 'success', text: 'Profile updated successfully.' });
    },
    onError: (error) => {
      setProfileMessage({ type: 'error', text: getErrorMessage(error) });
    },
  });

  const passwordMutation = useMutation({
    mutationFn: ({ current_password, new_password }: { current_password: string; new_password: string }) =>
      adminApi.changePassword(current_password, new_password),
    onSuccess: () => {
      setPasswordMessage({ type: 'success', text: 'Password changed successfully.' });
      setPasswords({ current_password: '', new_password: '', confirm_password: '' });
    },
    onError: (error) => {
      setPasswordMessage({ type: 'error', text: getErrorMessage(error) });
    },
  });

  function updateProfileField<Key extends keyof ProfileFormState>(key: Key, value: ProfileFormState[Key]) {
    setProfileMessage(null);
    setProfileForm((current) => ({ ...current, [key]: value }));
  }

  function updatePasswordField<Key extends keyof PasswordFormState>(key: Key, value: PasswordFormState[Key]) {
    setPasswordMessage(null);
    setPasswords((current) => ({ ...current, [key]: value }));
  }

  async function handleImageUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';

    if (!file) {
      return;
    }

    setIsUploadingImage(true);
    setProfileMessage(null);

    try {
      const response = await adminApi.uploadImage(file);
      const uploadedUrl = response.data?.data?.url;

      if (typeof uploadedUrl !== 'string' || !uploadedUrl.trim()) {
        throw new Error('The uploaded image could not be processed.');
      }

      setProfileForm((current) => ({ ...current, profile_image: uploadedUrl }));
      setProfileMessage({ type: 'success', text: 'Profile image uploaded. Save profile to keep this change.' });
    } catch (error) {
      setProfileMessage({ type: 'error', text: getErrorMessage(error) });
    } finally {
      setIsUploadingImage(false);
    }
  }

  function handleProfileSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setProfileMessage(null);

    if (!profileForm.name.trim() || !profileForm.email.trim()) {
      setProfileMessage({ type: 'error', text: 'Name and email are required.' });
      return;
    }

    profileMutation.mutate({
      name: profileForm.name.trim(),
      email: profileForm.email.trim(),
      profile_image: profileForm.profile_image.trim(),
    });
  }

  function handlePasswordSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPasswordMessage(null);

    if (passwords.new_password !== passwords.confirm_password) {
      setPasswordMessage({ type: 'error', text: 'Passwords do not match.' });
      return;
    }

    if (passwords.new_password.length < 6) {
      setPasswordMessage({ type: 'error', text: 'Password must be at least 6 characters.' });
      return;
    }

    passwordMutation.mutate({
      current_password: passwords.current_password,
      new_password: passwords.new_password,
    });
  }

  const messageClassName = (type: 'success' | 'error') => (type === 'success' ? 'text-green-600' : 'text-red-600');

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Admin Profile</h1>
        <p className="mt-1 text-sm text-gray-500">Manage your admin account, profile photo, email, and password.</p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[360px_1fr]">
        <section className="card">
          <input ref={imageInputRef} type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />

          <div className="flex flex-col items-center text-center">
            <div className="relative">
              <div className="flex h-32 w-32 items-center justify-center overflow-hidden rounded-3xl border border-gray-200 bg-accent-50 text-4xl font-bold text-accent-800">
                {profileForm.profile_image ? (
                  <img src={profileForm.profile_image} alt={profileForm.name || 'Admin profile'} className="h-full w-full object-cover" />
                ) : (
                  profileForm.name?.charAt(0) || <UserRound className="h-12 w-12" />
                )}
              </div>
              <button
                type="button"
                onClick={() => imageInputRef.current?.click()}
                disabled={isUploadingImage}
                className="absolute -bottom-3 -right-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-accent text-white shadow-lg transition hover:bg-accent-700 disabled:opacity-60"
                aria-label="Upload profile picture"
              >
                {isUploadingImage ? <Loader2 className="h-5 w-5 animate-spin" /> : <Camera className="h-5 w-5" />}
              </button>
            </div>

            <h2 className="mt-6 text-lg font-semibold text-gray-900">{profileForm.name || 'Admin User'}</h2>
            <p className="mt-1 text-sm text-gray-500">{profileForm.email || 'No email set'}</p>

            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button type="button" onClick={() => imageInputRef.current?.click()} disabled={isUploadingImage} className="btn-secondary inline-flex items-center gap-2">
                {isUploadingImage ? <Loader2 className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />}
                Upload Photo
              </button>
              {profileForm.profile_image && (
                <button
                  type="button"
                  onClick={() => updateProfileField('profile_image', '')}
                  className="inline-flex items-center gap-2 rounded-xl bg-red-50 px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-100"
                >
                  <Trash2 className="h-4 w-4" />
                  Remove
                </button>
              )}
            </div>

            <p className="mt-5 text-xs leading-relaxed text-gray-400">
              Upload a square image for the cleanest sidebar and profile display. Save the profile after uploading.
            </p>
          </div>
        </section>

        <div className="space-y-6">
          <section className="card">
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-accent-50 text-accent-800">
                <UserRound className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Account Details</h2>
                <p className="text-sm text-gray-500">Update your name, login email, and profile image.</p>
              </div>
            </div>

            <form onSubmit={handleProfileSubmit} className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">Name *</label>
                  <input required value={profileForm.name} onChange={(event) => updateProfileField('name', event.target.value)} className="input" />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">Email *</label>
                  <input required type="email" value={profileForm.email} onChange={(event) => updateProfileField('email', event.target.value)} className="input" />
                </div>
              </div>

              {profileMessage && <p className={`text-sm ${messageClassName(profileMessage.type)}`}>{profileMessage.text}</p>}

              <button type="submit" disabled={profileMutation.isPending} className="btn-primary inline-flex items-center gap-2">
                {profileMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                {profileMutation.isPending ? 'Saving...' : 'Save Profile'}
              </button>
            </form>
          </section>

          <section className="card">
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
                <KeyRound className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Change Password</h2>
                <p className="text-sm text-gray-500">Use your current password to set a new one.</p>
              </div>
            </div>

            <form onSubmit={handlePasswordSubmit} className="max-w-xl space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">Current Password *</label>
                <input
                  type="password"
                  required
                  value={passwords.current_password}
                  onChange={(event) => updatePasswordField('current_password', event.target.value)}
                  className="input"
                />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">New Password *</label>
                  <input
                    type="password"
                    required
                    value={passwords.new_password}
                    onChange={(event) => updatePasswordField('new_password', event.target.value)}
                    className="input"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">Confirm Password *</label>
                  <input
                    type="password"
                    required
                    value={passwords.confirm_password}
                    onChange={(event) => updatePasswordField('confirm_password', event.target.value)}
                    className="input"
                  />
                </div>
              </div>

              {passwordMessage && <p className={`text-sm ${messageClassName(passwordMessage.type)}`}>{passwordMessage.text}</p>}

              <button type="submit" disabled={passwordMutation.isPending} className="btn-primary inline-flex items-center gap-2">
                {passwordMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}
                {passwordMutation.isPending ? 'Changing...' : 'Change Password'}
              </button>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}
