import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  User,
  Mail,
  MapPin,
  Briefcase,
  Calendar,
  Save,
  Loader2,
  LogOut,
  AlertCircle,
} from 'lucide-react';
import useAuth from '../hooks/useAuth';
import useToast from '../hooks/useToast';
import userService from '../services/userService';
import {
  extractApiErrorMessage,
  formatDate,
  getInitials,
} from '../utils/formatters';

export default function ProfilePage() {
  const { user, updateUser, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    headline: '',
    targetRole: '',
    location: '',
    bio: '',
  });
  const [fieldError, setFieldError] = useState('');
  const [serverError, setServerError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        headline: user.headline || '',
        targetRole: user.targetRole || '',
        location: user.location || '',
        bio: user.bio || '',
      });
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setServerError('');
    if (name === 'name' && fieldError) {
      setFieldError('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || formData.name.trim().length < 2) {
      setFieldError('Name must be at least 2 characters long.');
      return;
    }

    setIsSaving(true);
    setServerError('');
    try {
      const data = await userService.updateProfile({
        name: formData.name.trim(),
        headline: formData.headline.trim(),
        targetRole: formData.targetRole.trim(),
        location: formData.location.trim(),
        bio: formData.bio.trim(),
      });
      updateUser(data.user);
      toast.success('Profile updated successfully.');
    } catch (err) {
      setServerError(extractApiErrorMessage(err, 'Unable to update profile.'));
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogout = () => {
    logout();
    toast.info('Signed out successfully.');
    navigate('/login');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Profile &amp; Account
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage your personal details and career preferences.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Profile Summary Card */}
        <div className="card-surface flex flex-col justify-between p-6 lg:col-span-4">
          <div>
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-600 to-violet-600 text-xl font-bold text-white shadow-sm">
                {getInitials(user?.name)}
              </div>
              <div className="min-w-0">
                <h2 className="truncate text-lg font-bold text-slate-900">
                  {user?.name}
                </h2>
                <p className="truncate text-sm text-slate-500">
                  {user?.headline || 'Job & Internship Seeker'}
                </p>
              </div>
            </div>

            <div className="mt-6 space-y-3 border-t border-slate-100 pt-5 text-sm text-slate-600">
              <div className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-teal-600" />
                <span className="truncate">{user?.email}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Briefcase className="h-4 w-4 shrink-0 text-violet-600" />
                <span>{user?.targetRole || 'Target role not set'}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <MapPin className="h-4 w-4 shrink-0 text-slate-400" />
                <span>{user?.location || 'Location not set'}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Calendar className="h-4 w-4 shrink-0 text-slate-400" />
                <span>Member since {formatDate(user?.createdAt)}</span>
              </div>
            </div>
          </div>

          <div className="mt-8 border-t border-slate-100 pt-5">
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50/70 px-4 py-2.5 text-sm font-medium text-rose-700 transition-colors hover:bg-rose-100"
            >
              <LogOut className="h-4 w-4" />
              <span>Sign out of JobTrack</span>
            </button>
          </div>
        </div>

        {/* Edit Profile Form */}
        <div className="card-surface p-6 sm:p-8 lg:col-span-8">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-teal-600 ring-1 ring-teal-100">
              <User className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Personal Information
              </h2>
              <p className="text-xs text-slate-500">
                Keep your display name and career profile up to date.
              </p>
            </div>
          </div>

          {serverError && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{serverError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Full Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="input-field"
                  placeholder="Your full name"
                />
                {fieldError && (
                  <p className="mt-1 text-xs text-rose-600">{fieldError}</p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Email Address
                </label>
                <input
                  type="email"
                  value={user?.email || ''}
                  disabled
                  className="input-field cursor-not-allowed bg-slate-50 text-slate-500"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Headline
                </label>
                <input
                  type="text"
                  name="headline"
                  value={formData.headline}
                  onChange={handleChange}
                  className="input-field"
                  placeholder="e.g. Final Year CS Student"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Target Role
                </label>
                <input
                  type="text"
                  name="targetRole"
                  value={formData.targetRole}
                  onChange={handleChange}
                  className="input-field"
                  placeholder="e.g. Full-Stack MERN Intern"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Preferred Location
                </label>
                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  className="input-field"
                  placeholder="e.g. Remote, Bengaluru, San Francisco"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Bio / Career Summary
                </label>
                <textarea
                  name="bio"
                  rows={4}
                  value={formData.bio}
                  onChange={handleChange}
                  className="input-field resize-y"
                  placeholder="Briefly summarize your skills, interests, or target timeline..."
                />
              </div>
            </div>

            <div className="flex justify-end border-t border-slate-100 pt-4">
              <button
                type="submit"
                disabled={isSaving}
                className="btn-primary"
              >
                {isSaving ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                <span>{isSaving ? 'Saving changes...' : 'Save Profile'}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
