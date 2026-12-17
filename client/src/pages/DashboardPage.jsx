import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  Send,
  CalendarClock,
  Award,
  XCircle,
  Plus,
  ArrowRight,
  MapPin,
  Calendar,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import dashboardService from '../services/dashboardService';
import applicationService from '../services/applicationService';
import useAuth from '../hooks/useAuth';
import useToast from '../hooks/useToast';
import StatCard from '../components/StatCard';
import StatusDistributionChart from '../components/StatusDistributionChart';
import { StatusBadge, JobTypeBadge } from '../components/StatusBadge';
import ApplicationFormModal from '../components/ApplicationFormModal';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import { extractApiErrorMessage, formatDate } from '../utils/formatters';

export default function DashboardPage() {
  const { user } = useAuth();
  const toast = useToast();

  const [dashboardData, setDashboardData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchDashboard = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const data = await dashboardService.getStats();
      setDashboardData(data);
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Failed to load dashboard statistics.'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const handleQuickAdd = async (payload) => {
    setIsSubmitting(true);
    try {
      await applicationService.create(payload);
      toast.success('Application added successfully.');
      setIsAddModalOpen(false);
      await fetchDashboard();
    } catch (err) {
      toast.error(extractApiErrorMessage(err, 'Failed to add application.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const stats = dashboardData?.stats || {
    total: 0,
    applied: 0,
    shortlisted: 0,
    interview: 0,
    selected: 0,
    rejected: 0,
  };

  const recentApplications = dashboardData?.recentApplications || [];
  const statusDistribution = dashboardData?.statusDistribution || [];
  const jobTypeDistribution = dashboardData?.jobTypeDistribution || [];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Welcome back, {user?.name?.split(' ')[0] || 'there'}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Here is a live snapshot of your job and internship applications.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsAddModalOpen(true)}
          className="btn-primary self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          <span>Quick Add Application</span>
        </button>
      </div>

      {isLoading ? (
        <div className="card-surface p-8">
          <LoadingSpinner label="Loading dashboard metrics..." />
        </div>
      ) : error ? (
        <div className="card-surface flex flex-col items-center justify-center gap-3 p-8 text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
            <AlertCircle className="h-5 w-5" />
          </div>
          <p className="text-sm font-medium text-slate-800">{error}</p>
          <button type="button" onClick={fetchDashboard} className="btn-secondary">
            <RefreshCw className="h-4 w-4" />
            Retry
          </button>
        </div>
      ) : (
        <>
          {/* Statistics Grid */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
            <StatCard
              title="Total Applications"
              value={stats.total}
              icon={Briefcase}
              accent="teal"
              subtitle={`${stats.shortlisted} shortlisted`}
            />
            <StatCard
              title="Applied"
              value={stats.applied}
              icon={Send}
              accent="violet"
              subtitle="Awaiting response"
            />
            <StatCard
              title="Interview Scheduled"
              value={stats.interview}
              icon={CalendarClock}
              accent="amber"
              subtitle="Active interview rounds"
            />
            <StatCard
              title="Selected"
              value={stats.selected}
              icon={Award}
              accent="emerald"
              subtitle="Offers received"
            />
            <StatCard
              title="Rejected"
              value={stats.rejected}
              icon={XCircle}
              accent="rose"
              subtitle="Closed applications"
            />
          </div>

          {/* Analytics + Recent Applications */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <StatusDistributionChart
                distribution={statusDistribution}
                jobTypeDistribution={jobTypeDistribution}
                total={stats.total}
              />
            </div>

            <div className="card-surface flex flex-col p-6 lg:col-span-7">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-base font-semibold text-slate-900">
                    Recent Applications
                  </h2>
                  <p className="mt-0.5 text-sm text-slate-500">
                    Your latest 5 submitted roles
                  </p>
                </div>
                <Link
                  to="/applications"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-teal-600 transition-colors hover:text-teal-700"
                >
                  <span>View all</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="mt-5 flex-1">
                {recentApplications.length === 0 ? (
                  <EmptyState
                    icon={Briefcase}
                    title="No applications yet"
                    description="Start tracking your career journey by logging your first job or internship application."
                    action={
                      <button
                        type="button"
                        onClick={() => setIsAddModalOpen(true)}
                        className="btn-primary"
                      >
                        <Plus className="h-4 w-4" />
                        Add First Application
                      </button>
                    }
                  />
                ) : (
                  <div className="divide-y divide-slate-100">
                    {recentApplications.map((app) => (
                      <Link
                        key={app._id}
                        to={`/applications/${app._id}`}
                        className="group flex flex-col justify-between gap-3 rounded-xl px-3 py-3.5 transition-colors hover:bg-slate-50/90 sm:flex-row sm:items-center"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="truncate font-semibold text-slate-900 group-hover:text-teal-700">
                              {app.jobRole}
                            </p>
                            <JobTypeBadge jobType={app.jobType} />
                          </div>
                          <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                            <span className="font-medium text-slate-700">
                              {app.companyName}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="h-3.5 w-3.5 text-slate-400" />
                              {app.location}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <Calendar className="h-3.5 w-3.5 text-slate-400" />
                              {formatDate(app.applicationDate)}
                            </span>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-2">
                          <StatusBadge status={app.status} />
                          <ArrowRight className="h-4 w-4 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-teal-600" />
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </>
      )}

      <ApplicationFormModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSubmit={handleQuickAdd}
        isSubmitting={isSubmitting}
      />
    </div>
  );
}
