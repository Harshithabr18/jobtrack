import { useEffect, useState } from 'react';
import { Briefcase, Loader2, X } from 'lucide-react';
import { APPLICATION_STATUSES, JOB_TYPES } from '../utils/constants';
import { toDateInputValue } from '../utils/formatters';

const buildInitialForm = (initialData) => ({
  companyName: initialData?.companyName || '',
  jobRole: initialData?.jobRole || '',
  jobType: initialData?.jobType || 'Internship',
  location: initialData?.location || '',
  applicationDate: toDateInputValue(initialData?.applicationDate),
  status: initialData?.status || 'Applied',
  companyWebsite: initialData?.companyWebsite || '',
  description: initialData?.description || '',
  notes: initialData?.notes || '',
});

export default function ApplicationFormModal({
  isOpen,
  onClose,
  onSubmit,
  initialData = null,
  isSubmitting = false,
}) {
  const isEditing = Boolean(initialData?._id);
  const [formData, setFormData] = useState(() => buildInitialForm(initialData));
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isOpen) {
      setFormData(buildInitialForm(initialData));
      setErrors({});
    }
  }, [isOpen, initialData]);

  if (!isOpen) return null;

  const validate = () => {
    const nextErrors = {};
    if (!formData.companyName.trim()) {
      nextErrors.companyName = 'Company name is required.';
    }
    if (!formData.jobRole.trim()) {
      nextErrors.jobRole = 'Job role is required.';
    }
    if (!formData.location.trim()) {
      nextErrors.location = 'Location is required.';
    }
    if (!formData.applicationDate) {
      nextErrors.applicationDate = 'Application date is required.';
    }
    if (formData.companyWebsite.trim()) {
      try {
        const parsed = new URL(formData.companyWebsite.trim());
        if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
          nextErrors.companyWebsite = 'Website must start with http:// or https://.';
        }
      } catch {
        nextErrors.companyWebsite = 'Please enter a valid URL (e.g. https://company.com).';
      }
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    await onSubmit({
      companyName: formData.companyName.trim(),
      jobRole: formData.jobRole.trim(),
      jobType: formData.jobType,
      location: formData.location.trim(),
      applicationDate: formData.applicationDate,
      status: formData.status,
      companyWebsite: formData.companyWebsite.trim(),
      description: formData.description.trim(),
      notes: formData.notes.trim(),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
    >
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-600 ring-1 ring-teal-100">
              <Briefcase className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                {isEditing ? 'Edit Application' : 'Add New Application'}
              </h2>
              <p className="text-xs text-slate-500">
                {isEditing
                  ? 'Update role details, progress status, or interview notes.'
                  : 'Log a job or internship application to track its progress.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto px-6 py-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Company Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                name="companyName"
                value={formData.companyName}
                onChange={handleChange}
                placeholder="e.g. Stripe, Linear, Google"
                className="input-field"
              />
              {errors.companyName && (
                <p className="mt-1 text-xs text-rose-600">{errors.companyName}</p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Job Role <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                name="jobRole"
                value={formData.jobRole}
                onChange={handleChange}
                placeholder="e.g. Software Engineer Intern"
                className="input-field"
              />
              {errors.jobRole && (
                <p className="mt-1 text-xs text-rose-600">{errors.jobRole}</p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Job Type <span className="text-rose-500">*</span>
              </label>
              <select
                name="jobType"
                value={formData.jobType}
                onChange={handleChange}
                className="input-field"
              >
                {JOB_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Location <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleChange}
                placeholder="e.g. Bengaluru / Remote"
                className="input-field"
              />
              {errors.location && (
                <p className="mt-1 text-xs text-rose-600">{errors.location}</p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Application Date <span className="text-rose-500">*</span>
              </label>
              <input
                type="date"
                name="applicationDate"
                value={formData.applicationDate}
                onChange={handleChange}
                className="input-field"
              />
              {errors.applicationDate && (
                <p className="mt-1 text-xs text-rose-600">
                  {errors.applicationDate}
                </p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Application Status
              </label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="input-field"
              >
                {APPLICATION_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Company Website
              </label>
              <input
                type="url"
                name="companyWebsite"
                value={formData.companyWebsite}
                onChange={handleChange}
                placeholder="https://company.com/careers"
                className="input-field"
              />
              {errors.companyWebsite && (
                <p className="mt-1 text-xs text-rose-600">
                  {errors.companyWebsite}
                </p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Job Description
              </label>
              <textarea
                name="description"
                rows={3}
                value={formData.description}
                onChange={handleChange}
                placeholder="Key responsibilities, tech stack, or compensation details..."
                className="input-field resize-y"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Notes
              </label>
              <textarea
                name="notes"
                rows={3}
                value={formData.notes}
                onChange={handleChange}
                placeholder="Recruiter contacts, interview dates, or follow-up reminders..."
                className="input-field resize-y"
              />
            </div>
          </div>

          <div className="mt-6 flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary"
            >
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {isSubmitting
                ? isEditing
                  ? 'Saving...'
                  : 'Adding...'
                : isEditing
                  ? 'Save Changes'
                  : 'Add Application'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
