import type { ApplicationStatus, EmploymentType, JobStatus } from '../types';

export const titleCase = (value?: string | null) => (value || '').replace(/_/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
export const formatDate = (value?: string | null) => value ? new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(value)) : '—';
export const formatDateTime = (value?: string | null) => value ? new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value)) : '—';
export const initials = (name?: string | null) => (name || 'User').split(' ').filter(Boolean).slice(0, 2).map(x => x[0]?.toUpperCase()).join('');
export const employmentLabel = (value: EmploymentType) => titleCase(value);
export const applicationStatusLabel = (value: ApplicationStatus) => titleCase(value);
export const jobStatusLabel = (value: JobStatus) => titleCase(value);
export const truncate = (value: string, max = 100) => value.length > max ? `${value.slice(0, max).trim()}…` : value;
