export const JOB_TYPES = ['Internship', 'Full-time', 'Part-time'];

export const APPLICATION_STATUSES = [
  'Applied',
  'Shortlisted',
  'Interview',
  'Selected',
  'Rejected',
];

export const STATUS_META = {
  Applied: {
    label: 'Applied',
    badgeClass: 'bg-teal-50 text-teal-700 border-teal-200',
    dotClass: 'bg-teal-500',
    barClass: 'bg-teal-500',
  },
  Shortlisted: {
    label: 'Shortlisted',
    badgeClass: 'bg-violet-50 text-violet-700 border-violet-200',
    dotClass: 'bg-violet-500',
    barClass: 'bg-violet-500',
  },
  Interview: {
    label: 'Interview',
    badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
    dotClass: 'bg-amber-500',
    barClass: 'bg-amber-500',
  },
  Selected: {
    label: 'Selected',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dotClass: 'bg-emerald-500',
    barClass: 'bg-emerald-500',
  },
  Rejected: {
    label: 'Rejected',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
    dotClass: 'bg-rose-500',
    barClass: 'bg-rose-500',
  },
};

export const JOB_TYPE_META = {
  Internship: {
    badgeClass: 'bg-violet-50 text-violet-700 border-violet-200',
  },
  'Full-time': {
    badgeClass: 'bg-teal-50 text-teal-700 border-teal-200',
  },
  'Part-time': {
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
  },
};
