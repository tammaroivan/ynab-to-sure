import type { RawRow, ConvertedRow, CategoryRow, AccountRow, DateFormat, SignConvention } from '../types';
import { SURE_FIELDS, CATEGORY_COLORS } from '../constants';

export function parseMoney(value: string): number {
  if (!value) {
    return 0;
  }

  return parseFloat(value.replace(/[$,]/g, '')) || 0;
}

export function formatDate(dateStr: string, format: DateFormat): string {
  const parts = dateStr.split('/');

  if (parts.length !== 3) {
    return dateStr;
  }

  const [day, month, year] = parts;

  switch (format) {
    case 'MM/DD/YYYY': return `${month}/${day}/${year}`;
    case 'YYYY-MM-DD': return `${year}-${month}-${day}`;
    default: return dateStr;
  }
}

export function convert(
  rawRows: RawRow[],
  mapping: Record<string, string>,
  dateFormat: DateFormat,
  signConvention: SignConvention,
  excludeTransfers: boolean,
): ConvertedRow[] {
  const result: ConvertedRow[] = [];

  for (const row of rawRows) {
    if (excludeTransfers && (row['Payee'] || '').startsWith('Transfer :')) {
      continue;
    }

    const out: ConvertedRow = {};

    for (const field of SURE_FIELDS) {
      const col = mapping[field.sure];

      if (field.sure === 'Amount') {
        if (col === '__computed__') {
          const inflow = parseMoney(row['Inflow']);
          const outflow = parseMoney(row['Outflow']);
          let amount: number;

          if (inflow > 0) {
            amount = inflow;
          } else if (outflow > 0) {
            amount = -outflow;
          } else {
            amount = 0;
          }

          if (signConvention === 'inflow_negative') {
            amount = -amount;
          }

          out['Amount'] = amount.toFixed(2);
        } else {
          out['Amount'] = parseMoney(row[col] || '').toFixed(2);
        }
      } else if (field.sure === 'Date') {
        out['Date'] = formatDate(row[col] || '', dateFormat);
      } else if (field.sure === 'Category') {
        const catGroup = (row['Category Group'] || '').trim();
        const catName = (row['Category'] || '').trim();

        if (catGroup === 'Inflow') {
          out['Category'] = 'Income';
        } else if (catGroup === 'Hidden Categories') {
          out['Category'] = catName;
        } else {
          out['Category'] = row[col] || '';
        }
      } else {
        out[field.sure] = row[col] || '';
      }
    }

    result.push(out);
  }

  return result;
}

const YNAB_SKIP_GROUPS = new Set(['Inflow']);
const YNAB_SKIP_CATS = new Set(['Ready to Assign']);

function guessClassification(group: string, name: string): string {
  const groupLower = (group || '').toLowerCase();
  const nameLower = (name || '').toLowerCase();

  if (groupLower === 'inflow' || nameLower.includes('income') || nameLower.includes('salary') || nameLower.includes('ready to assign')) {
    return 'income';
  }

  if (groupLower === 'credit card payments' || nameLower.includes('transfer')) {
    return 'transfer';
  }

  return 'expense';
}

export function buildCategories(rawRows: RawRow[]): CategoryRow[] {
  const groupSet = new Set<string>();
  const catMap = new Map<string, { group: string; cat: string }>();

  for (const row of rawRows) {
    const group = (row['Category Group'] || '').trim();
    const cat = (row['Category'] || '').trim();

    if (!group && !cat) {
      continue;
    }

    if (YNAB_SKIP_GROUPS.has(group)) {
      continue;
    }

    if (YNAB_SKIP_CATS.has(cat)) {
      continue;
    }

    if (group === 'Hidden Categories') {
      if (cat) {
        catMap.set('|' + cat, { group: '', cat });
      }

      continue;
    }

    if (group) {
      groupSet.add(group);
    }

    if (cat && group) {
      catMap.set(group + '|' + cat, { group, cat });
    }
  }

  const categoryData: CategoryRow[] = [];
  let colorIdx = 0;

  // "Income" as top-level income category
  categoryData.push({ name: 'Income', color: '#22c55e', parent: '', classification: 'income', included: true });

  // Group children by parent
  const childrenByGroup = new Map<string, string[]>();

  for (const { group, cat } of catMap.values()) {
    if (!childrenByGroup.has(group)) {
      childrenByGroup.set(group, []);
    }

    childrenByGroup.get(group)!.push(cat);
  }

  // Sort children within each group
  for (const children of childrenByGroup.values()) {
    children.sort();
  }

  // Emit parent groups with their children directly underneath
  const sortedGroups = [...groupSet].sort();

  for (const groupName of sortedGroups) {
    const color = CATEGORY_COLORS[colorIdx % CATEGORY_COLORS.length];

    colorIdx++;
    categoryData.push({ name: groupName, color, parent: '', classification: guessClassification(groupName, groupName), included: true });

    const children = childrenByGroup.get(groupName) || [];

    for (const childName of children) {
      categoryData.push({
        name: childName,
        color,
        parent: groupName,
        classification: guessClassification(groupName, childName),
        included: true,
      });
    }
  }

  // Top-level categories without a parent (e.g. formerly hidden)
  const orphans = childrenByGroup.get('');

  if (orphans) {
    for (const childName of orphans) {
      categoryData.push({
        name: childName,
        color: CATEGORY_COLORS[colorIdx++ % CATEGORY_COLORS.length],
        parent: '',
        classification: guessClassification('', childName),
        included: true,
      });
    }
  }

  return categoryData;
}

function guessAccountType(name: string): string {
  const nameLower = name.toLowerCase();

  if (nameLower.includes('credit') || nameLower.includes('amex')) {
    return 'Credit Card';
  }

  if (nameLower.includes('invest')) {
    return 'Investment';
  }

  if (nameLower.includes('crypto')) {
    return 'Crypto';
  }

  if (nameLower.includes('loan')) {
    return 'Loan';
  }

  return 'Depository';
}

export function buildAccounts(rawRows: RawRow[]): AccountRow[] {
  const balances: Record<string, number> = {};

  for (const row of rawRows) {
    const acct = row['Account'] || '';

    if (!acct) {
      continue;
    }

    if (!balances[acct]) {
      balances[acct] = 0;
    }

    balances[acct] += parseMoney(row['Inflow']) - parseMoney(row['Outflow']);
  }

  return Object.keys(balances).sort().map(name => ({
    name,
    balance: Math.round(balances[name] * 100) / 100,
    type: guessAccountType(name),
    currency: 'AUD',
    included: true,
  }));
}
