import type { SureField } from './types';

export const SURE_FIELDS: SureField[] = [
  { sure: 'Date', defaultCol: 'Date' },
  { sure: 'Amount', defaultCol: '__computed__', note: 'Computed from Inflow/Outflow' },
  { sure: 'Account', defaultCol: 'Account' },
  { sure: 'Name', defaultCol: 'Payee' },
  { sure: 'Category', defaultCol: 'Category' },
  { sure: 'Tags', defaultCol: 'Flag' },
  { sure: 'Notes', defaultCol: 'Memo' },
];

export const ACCOUNT_TYPES = [
  'Depository', 'Investment', 'Crypto', 'Property', 'Vehicle',
  'Other Asset', 'Credit Card', 'Loan', 'Other Liability',
];

export const CLASSIFICATIONS = ['expense', 'income', 'transfer'];

export const CATEGORY_COLORS = [
  '#f97316', '#ef4444', '#eab308', '#22c55e', '#3b82f6', '#8b5cf6',
  '#ec4899', '#14b8a6', '#f59e0b', '#6366f1', '#10b981', '#d946ef',
  '#0ea5e9', '#84cc16', '#f43f5e', '#407706', '#7c3aed', '#059669',
];
