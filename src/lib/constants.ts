import type { ApplicationStatus, EmploymentType, QuestionType } from '../types';
export const APPLICATION_STATUSES: ApplicationStatus[] = ['applied', 'screened', 'shortlisted', 'interview', 'selected', 'rejected'];
export const EMPLOYMENT_TYPES: EmploymentType[] = ['full_time', 'part_time', 'contract', 'temporary', 'internship'];
export const QUESTION_TYPES: { value: QuestionType; label: string }[] = [
  { value: 'text', label: 'Short text' }, { value: 'textarea', label: 'Long text' }, { value: 'number', label: 'Number' },
  { value: 'yes_no', label: 'Yes / No' }, { value: 'single_select', label: 'Single choice' }, { value: 'multi_select', label: 'Multiple choice' },
];
export const STATUS_NEXT: Record<ApplicationStatus, ApplicationStatus[]> = {
  applied: ['screened', 'shortlisted', 'rejected'], screened: ['shortlisted', 'interview', 'rejected'],
  shortlisted: ['interview', 'selected', 'rejected'], interview: ['selected', 'rejected'], selected: ['interview'], rejected: [],
};
