import { useState } from 'react';
import { HiUser, HiArrowRight } from 'react-icons/hi2';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import * as userService from '../services/userService';
import Card from '../components/common/Card';
import Input from '../components/common/Input';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import PageHeader from '../components/common/PageHeader';

const Profile = () => {
  const { user, checkSession } = useAuth();
  const { showToast } = useToast();
  const [name, setName] = useState(user?.name || '');
  const [pictureFile, setPictureFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const baseUrl = import.meta.env.VITE_API_URL.replace('/api', '');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const formData = new FormData();
      formData.append('name', name);
      if (pictureFile) formData.append('profilePicture', pictureFile);

      await userService.updateMyProfile(formData);
      await checkSession();
      showToast('Profile updated successfully!');
    } catch (err) {
      setError(err.message);
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10">
      <PageHeader
        title="User Profile Settings"
        description="Manage your display name, profile avatar, and account role identity."
      />

      {error && (
        <div className="p-4 mb-6 text-xs font-semibold text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/80 border border-red-200 dark:border-red-800/80 rounded-2xl flex items-center gap-2">
          <span>⚠️</span>
          <span>{error}</span>
        </div>
      )}

      <Card className="p-6 sm:p-8">
        <div className="flex items-center gap-5 mb-8 pb-8 border-b border-slate-100 dark:border-slate-800">
          <div className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-brand-500 to-indigo-500 text-white flex items-center justify-center text-3xl font-extrabold shadow-md overflow-hidden shrink-0">
            {user?.profilePicture ? (
              <img src={`${baseUrl}${user.profilePicture}`} alt={user.name} className="w-full h-full object-cover" />
            ) : (
              user?.name?.charAt(0).toUpperCase()
            )}
          </div>
          <div>
            <h2 className="font-bold text-xl text-slate-900 dark:text-white leading-snug">{user?.name}</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-2">{user?.email}</p>
            <Badge variant="brand" className="capitalize">
              {user?.role} Account
            </Badge>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <Input label="Display Name" value={name} onChange={(e) => setName(e.target.value)} required />

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">Upload Profile Avatar</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setPictureFile(e.target.files[0])}
              className="text-xs text-slate-500 dark:text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-brand-50 dark:file:bg-brand-950 file:text-brand-600 dark:file:text-brand-400 hover:file:bg-brand-100 cursor-pointer"
            />
          </div>

          <Button type="submit" loading={saving} size="lg" className="w-full mt-4">
            Save Profile Changes <HiArrowRight className="ml-1 text-base" />
          </Button>
        </form>
      </Card>
    </div>
  );
};

export default Profile;
