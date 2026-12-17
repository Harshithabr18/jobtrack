import { STATUS_META } from '../utils/constants';
import { BarChart3 } from 'lucide-react';

export default function StatusDistributionChart({
  distribution = [],
  jobTypeDistribution = [],
  total = 0,
}) {
  return (
    <div className="card-surface p-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Application Status Distribution
          </h2>
          <p className="mt-0.5 text-sm text-slate-500">
            Stage-by-stage breakdown across {total}{' '}
            {total === 1 ? 'application' : 'applications'}
          </p>
        </div>
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600 ring-1 ring-violet-100">
          <BarChart3 className="h-5 w-5" />
        </div>
      </div>

      {/* Stacked overview bar */}
      <div className="mt-5">
        <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-100">
          {total > 0 ? (
            distribution.map((item) => {
              if (item.count === 0) return null;
              const meta = STATUS_META[item.status] || { barClass: 'bg-slate-400' };
              return (
                <div
                  key={item.status}
                  style={{ width: `${item.percentage}%` }}
                  className={`${meta.barClass} transition-all duration-500`}
                  title={`${item.status}: ${item.count} (${item.percentage}%)`}
                />
              );
            })
          ) : (
            <div className="h-full w-full bg-slate-200/70" />
          )}
        </div>
      </div>

      {/* Individual stage bars */}
      <div className="mt-5 space-y-3.5">
        {distribution.map((item) => {
          const meta = STATUS_META[item.status] || {
            label: item.status,
            barClass: 'bg-slate-400',
            dotClass: 'bg-slate-400',
          };
          return (
            <div key={item.status} className="space-y-1.5">
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <span className={`h-2.5 w-2.5 rounded-full ${meta.dotClass}`} />
                  <span className="font-medium text-slate-700">{meta.label}</span>
                </div>
                <div className="flex items-center gap-2 tabular-nums">
                  <span className="font-semibold text-slate-900">{item.count}</span>
                  <span className="w-10 text-right text-xs text-slate-400">
                    {item.percentage}%
                  </span>
                </div>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${meta.barClass}`}
                  style={{ width: `${item.percentage}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Job type summary */}
      {jobTypeDistribution.length > 0 && (
        <div className="mt-6 border-t border-slate-100 pt-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            By Job Type
          </p>
          <div className="mt-3 grid grid-cols-3 gap-2.5">
            {jobTypeDistribution.map((entry) => (
              <div
                key={entry.jobType}
                className="rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-2.5 text-center"
              >
                <p className="text-lg font-bold text-slate-900">{entry.count}</p>
                <p className="text-xs font-medium text-slate-500">{entry.jobType}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
