import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Building2,
  Calendar,
  ExternalLink,
  MapPin,
  Pencil,
  Trash2,
  FileText,
  StickyNote,
  Clock,
  AlertCircle,
} from 'lucide-react';
import applicationService from '../services/applicationService';
import useToast from '../hooks/useToast';
import { APPLICATION_STATUSES } from '../utils/constants';
import { extractApiErrorMessage, formatDate } from '../utils/formatters';
import { JobTypeBadge, StatusBadge } from '../components/StatusBadge';
import ApplicationFormModal from '../components/ApplicationFormModal';
import ConfirmDeleteModal from '../components/ConfirmDeleteModal';
import LoadingSpinner from '../components/LoadingSpinner';

export default function ApplicationDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [application, setApplication] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isStatusUpdating, setIsStatusUpdating] = useState(false);

  const fetchApplication = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const data = await applicationService.getById(id);
      setApplication(data.application);
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Application could not be loaded.'));
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchApplication();
  }, [fetchApplication]);

  const handleStatusChange = async (newStatus) => {
    if (!application || newStatus === application.status) return;
    setIsStatusUpdating(true);
    try {
      const data = await applicationService.update(application._id, {
        status: newStatus,
      });
      setApplication(data.application);
      toast.success(`Application status updated to ${newStatus}.`);
    } catch (err) {
      toast.error(extractApiErrorMessage(err, 'Failed to update status.'));
    } finally {
      setIsStatusUpdating(false);
    }
  };

  const handleEditSubmit = async (payload) => {
    setIsSubmitting(true);
    try {
      const data = await applicationService.update(application._id, payload);
      setApplication(data.application);
      setIsEditOpen(false);
      toast.success('Application details updated.');
    } catch (err) {
      toast.error(extractApiErrorMessage(err, 'Failed to update application.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    setIsDeleting(true);
    try {
      await applicationService.remove(application._id);
      toast.success('Application deleted.');
      navigate('/applications', { replace: true });
    } catch (err) {
      toast.error(extractApiErrorMessage(err, 'Failed to delete application.'));
      setIsDeleting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="card-surface p-10">
        <LoadingSpinner label="Loading application details..." />
      </div>
    );
  }

  if (error || !application) {
    return (
      <div className="card-surface flex flex-col items-center justify-center gap-4 p-10 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
          <AlertCircle className="h-6 w-6" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Unable to display application
          </h2>
          <p className="mt-1 text-sm text-slate-500">{error}</p>
        </div>
        <Link to="/applications" className="btn-secondary">
          <ArrowLeft className="h-4 w-4" />
          Back to Applications
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/applications"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition-colors hover:text-teal-700"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Applications</span>
        </Link>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setIsEditOpen(true)}
            className="btn-secondary"
          >
            <Pencil className="h-4 w-4" />
            <span>Edit</span>
          </button>
          <button
            type="button"
            onClick={() => setIsDeleteOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-white px-4 py-2.5 text-sm font-medium text-rose-600 shadow-sm transition-colors hover:bg-rose-50"
          >
            <Trash2 className="h-4 w-4" />
            <span>Delete</span>
          </button>
        </div>
      </div>

      {/* Main Details Card */}
      <div className="card-surface overflow-hidden">
        <div className="border-b border-slate-100 bg-gradient-to-r from-teal-50/60 via-white to-violet-50/60 p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <StatusBadge status={application.status} />
                <JobTypeBadge jobType={application.jobType} />
              </div>

              <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                {application.jobRole}
              </h1>

              <div className="mt-2.5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-600">
                <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
                  <Building2 className="h-4 w-4 text-teal-600" />
                  {application.companyName}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-violet-600" />
                  {application.location}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-4 w-4 text-slate-400" />
                  Applied on {formatDate(application.applicationDate)}
                </span>
              </div>

              {application.companyWebsite && (
                <a
                  href={application.companyWebsite}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-teal-700 hover:text-teal-800 hover:underline"
                >
                  <span>{application.companyWebsite}</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>

            {/* Live Status Switcher */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-soft sm:min-w-[210px]">
              <label
                htmlFor="detail-status-select"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-400"
              >
                Update Status
              </label>
              <select
                id="detail-status-select"
                value={application.status}
                disabled={isStatusUpdating}
                onChange={(e) => handleStatusChange(e.target.value)}
                className="input-field mt-2"
              >
                {APPLICATION_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 p-6 sm:p-8 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-100 bg-slate-50/60 p-5">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <FileText className="h-4 w-4 text-teal-600" />
              <span>Job Description</span>
            </div>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-600">
              {application.description
                ? application.description
                : 'No job description added yet.'}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-slate-50/60 p-5">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <StickyNote className="h-4 w-4 text-violet-600" />
              <span>Personal Notes</span>
            </div>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-600">
              {application.notes
                ? application.notes
                : 'No personal notes added yet.'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-6 py-4 text-xs text-slate-400 sm:px-8">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5" />
            Created {formatDate(application.createdAt)}
          </span>
          <span>Last updated {formatDate(application.updatedAt)}</span>
        </div>
      </div>

      <ApplicationFormModal
        isOpen={isEditOpen}
        initialData={application}
        onClose={() => setIsEditOpen(false)}
        onSubmit={handleEditSubmit}
        isSubmitting={isSubmitting}
      />

      <ConfirmDeleteModal
        isOpen={isDeleteOpen}
        title="Delete Application"
        message={`Are you sure you want to delete your ${application.jobRole} application at ${application.companyName}?`}
        isLoading={isDeleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setIsDeleteOpen(false)}
      />
    </div>
  );
}
