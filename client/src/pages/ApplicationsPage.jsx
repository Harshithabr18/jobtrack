import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  Search,
  Filter,
  RotateCcw,
  Eye,
  Pencil,
  Trash2,
  MapPin,
  Calendar,
  ExternalLink,
  Briefcase,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import applicationService from '../services/applicationService';
import useToast from '../hooks/useToast';
import { APPLICATION_STATUSES, JOB_TYPES } from '../utils/constants';
import { extractApiErrorMessage, formatDate } from '../utils/formatters';
import { JobTypeBadge, StatusBadge } from '../components/StatusBadge';
import ApplicationFormModal from '../components/ApplicationFormModal';
import ConfirmDeleteModal from '../components/ConfirmDeleteModal';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

export default function ApplicationsPage() {
  const toast = useToast();

  const [applications, setApplications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters & search
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [jobTypeFilter, setJobTypeFilter] = useState('All');
  const [sortOrder, setSortOrder] = useState('newest');

  // Modals & mutations
  const [formModalState, setFormModalState] = useState({
    isOpen: false,
    editingApp: null,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [updatingStatusId, setUpdatingStatusId] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const hasActiveFilters = useMemo(
    () =>
      Boolean(debouncedSearch) ||
      statusFilter !== 'All' ||
      jobTypeFilter !== 'All' ||
      sortOrder !== 'newest',
    [debouncedSearch, statusFilter, jobTypeFilter, sortOrder]
  );

  const fetchApplications = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const data = await applicationService.getAll({
        search: debouncedSearch,
        status: statusFilter,
        jobType: jobTypeFilter,
        sort: sortOrder,
      });
      setApplications(data.applications || []);
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Failed to fetch applications.'));
    } finally {
      setIsLoading(false);
    }
  }, [debouncedSearch, statusFilter, jobTypeFilter, sortOrder]);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  const handleClearFilters = () => {
    setSearchInput('');
    setDebouncedSearch('');
    setStatusFilter('All');
    setJobTypeFilter('All');
    setSortOrder('newest');
  };

  const handleFormSubmit = async (payload) => {
    setIsSubmitting(true);
    try {
      if (formModalState.editingApp?._id) {
        await applicationService.update(formModalState.editingApp._id, payload);
        toast.success('Application updated successfully.');
      } else {
        await applicationService.create(payload);
        toast.success('Application added successfully.');
      }
      setFormModalState({ isOpen: false, editingApp: null });
      await fetchApplications();
    } catch (err) {
      toast.error(extractApiErrorMessage(err, 'Unable to save application.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleQuickStatusChange = async (appId, newStatus) => {
    setUpdatingStatusId(appId);
    try {
      const data = await applicationService.update(appId, { status: newStatus });
      setApplications((prev) =>
        prev.map((item) => (item._id === appId ? data.application : item))
      );
      toast.success(`Status updated to ${newStatus}.`);
    } catch (err) {
      toast.error(extractApiErrorMessage(err, 'Failed to update status.'));
    } finally {
      setUpdatingStatusId('');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget?._id) return;
    setIsDeleting(true);
    try {
      await applicationService.remove(deleteTarget._id);
      toast.success('Application deleted.');
      setDeleteTarget(null);
      await fetchApplications();
    } catch (err) {
      toast.error(extractApiErrorMessage(err, 'Failed to delete application.'));
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Applications
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Search, filter, and manage every job and internship in your pipeline.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setFormModalState({ isOpen: true, editingApp: null })}
          className="btn-primary self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          <span>Add Application</span>
        </button>
      </div>

      {/* Search & Filters Card */}
      <div className="card-surface p-4 sm:p-5">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          {/* Search */}
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by company or job role..."
              className="input-field pl-10"
              aria-label="Search applications"
            />
          </div>

          {/* Status Filter */}
          <div className="md:col-span-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="input-field"
              aria-label="Filter by status"
            >
              <option value="All">All Statuses</option>
              {APPLICATION_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          {/* Job Type Filter */}
          <div className="md:col-span-2">
            <select
              value={jobTypeFilter}
              onChange={(e) => setJobTypeFilter(e.target.value)}
              className="input-field"
              aria-label="Filter by job type"
            >
              <option value="All">All Job Types</option>
              {JOB_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          {/* Sort */}
          <div className="md:col-span-2">
            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              className="input-field"
              aria-label="Sort by application date"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
            </select>
          </div>

          {/* Clear Filters */}
          <div className="md:col-span-1">
            <button
              type="button"
              onClick={handleClearFilters}
              disabled={!hasActiveFilters}
              title="Clear filters"
              className="btn-secondary w-full px-3"
            >
              <RotateCcw className="h-4 w-4" />
              <span className="md:hidden">Clear Filters</span>
            </button>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <div className="flex items-center gap-1.5">
            <Filter className="h-3.5 w-3.5 text-teal-600" />
            <span>
              Showing <strong className="text-slate-800">{applications.length}</strong>{' '}
              {applications.length === 1 ? 'application' : 'applications'}
            </span>
          </div>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleClearFilters}
              className="font-medium text-violet-600 hover:text-violet-700"
            >
              Reset all filters
            </button>
          )}
        </div>
      </div>

      {/* Applications List / Table */}
      {isLoading ? (
        <div className="card-surface p-8">
          <LoadingSpinner label="Loading applications..." />
        </div>
      ) : error ? (
        <div className="card-surface flex flex-col items-center justify-center gap-3 p-8 text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
            <AlertCircle className="h-5 w-5" />
          </div>
          <p className="text-sm font-medium text-slate-800">{error}</p>
          <button type="button" onClick={fetchApplications} className="btn-secondary">
            <RefreshCw className="h-4 w-4" />
            Retry
          </button>
        </div>
      ) : applications.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title={
            hasActiveFilters
              ? 'No matching applications found'
              : 'No applications tracked yet'
          }
          description={
            hasActiveFilters
              ? 'Try adjusting your search keywords or clearing your active filters.'
              : 'Add your first job or internship application to start tracking your progress.'
          }
          action={
            hasActiveFilters ? (
              <button
                type="button"
                onClick={handleClearFilters}
                className="btn-secondary"
              >
                <RotateCcw className="h-4 w-4" />
                Clear Filters
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setFormModalState({ isOpen: true, editingApp: null })}
                className="btn-primary"
              >
                <Plus className="h-4 w-4" />
                Add Application
              </button>
            )
          }
        />
      ) : (
        <>
          {/* Desktop Table */}
          <div className="card-surface hidden overflow-hidden md:block">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200/80 bg-slate-50/70 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <th className="px-5 py-3.5">Company &amp; Role</th>
                    <th className="px-4 py-3.5">Job Type</th>
                    <th className="px-4 py-3.5">Location</th>
                    <th className="px-4 py-3.5">Applied Date</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {applications.map((app) => (
                    <tr
                      key={app._id}
                      className="transition-colors hover:bg-slate-50/80"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <Link
                            to={`/applications/${app._id}`}
                            className="font-semibold text-slate-900 hover:text-teal-700"
                          >
                            {app.jobRole}
                          </Link>
                          {app.companyWebsite && (
                            <a
                              href={app.companyWebsite}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-slate-400 hover:text-teal-600"
                              title="Open company website"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                          )}
                        </div>
                        <p className="mt-0.5 text-xs font-medium text-slate-500">
                          {app.companyName}
                        </p>
                      </td>
                      <td className="px-4 py-4">
                        <JobTypeBadge jobType={app.jobType} />
                      </td>
                      <td className="px-4 py-4 text-slate-600">{app.location}</td>
                      <td className="px-4 py-4 tabular-nums text-slate-600">
                        {formatDate(app.applicationDate)}
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-2">
                          <StatusBadge status={app.status} />
                          <select
                            value={app.status}
                            disabled={updatingStatusId === app._id}
                            onChange={(e) =>
                              handleQuickStatusChange(app._id, e.target.value)
                            }
                            aria-label={`Update status for ${app.companyName}`}
                            className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-600 transition-colors hover:border-teal-400 focus:border-teal-500 focus:outline-none"
                          >
                            {APPLICATION_STATUSES.map((status) => (
                              <option key={status} value={status}>
                                {status}
                              </option>
                            ))}
                          </select>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="inline-flex items-center justify-end gap-1">
                          <Link
                            to={`/applications/${app._id}`}
                            className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-teal-50 hover:text-teal-700"
                            title="View details"
                            aria-label={`View details for ${app.jobRole}`}
                          >
                            <Eye className="h-4 w-4" />
                          </Link>
                          <button
                            type="button"
                            onClick={() =>
                              setFormModalState({ isOpen: true, editingApp: app })
                            }
                            className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-violet-50 hover:text-violet-700"
                            title="Edit application"
                            aria-label={`Edit ${app.jobRole}`}
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(app)}
                            className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                            title="Delete application"
                            aria-label={`Delete ${app.jobRole}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Cards */}
          <div className="space-y-3 md:hidden">
            {applications.map((app) => (
              <div key={app._id} className="card-surface p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <Link
                      to={`/applications/${app._id}`}
                      className="text-base font-semibold text-slate-900 hover:text-teal-700"
                    >
                      {app.jobRole}
                    </Link>
                    <p className="text-sm font-medium text-slate-600">
                      {app.companyName}
                    </p>
                  </div>
                  <StatusBadge status={app.status} />
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <JobTypeBadge jobType={app.jobType} />
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" />
                    {app.location}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    {formatDate(app.applicationDate)}
                  </span>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                  <select
                    value={app.status}
                    disabled={updatingStatusId === app._id}
                    onChange={(e) =>
                      handleQuickStatusChange(app._id, e.target.value)
                    }
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700"
                  >
                    {APPLICATION_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>

                  <div className="flex items-center gap-1">
                    <Link
                      to={`/applications/${app._id}`}
                      className="rounded-lg p-2 text-slate-500 hover:bg-teal-50 hover:text-teal-700"
                      aria-label="View details"
                    >
                      <Eye className="h-4 w-4" />
                    </Link>
                    <button
                      type="button"
                      onClick={() =>
                        setFormModalState({ isOpen: true, editingApp: app })
                      }
                      className="rounded-lg p-2 text-slate-500 hover:bg-violet-50 hover:text-violet-700"
                      aria-label="Edit application"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(app)}
                      className="rounded-lg p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                      aria-label="Delete application"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      <ApplicationFormModal
        isOpen={formModalState.isOpen}
        initialData={formModalState.editingApp}
        onClose={() => setFormModalState({ isOpen: false, editingApp: null })}
        onSubmit={handleFormSubmit}
        isSubmitting={isSubmitting}
      />

      <ConfirmDeleteModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Application"
        message={`Are you sure you want to remove "${deleteTarget?.jobRole || ''}" at ${deleteTarget?.companyName || ''}? This cannot be undone.`}
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
