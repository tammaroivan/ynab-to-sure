import { useState } from 'react';
import type { AccountRow } from '../types';
import { ACCOUNT_TYPES } from '../constants';
import { csvField } from '../utils/csv';
import { downloadCSV } from '../utils/download';
import Panel from './Panel';

export default function AccountsPanel({ initialAccounts }: { initialAccounts: AccountRow[] }) {
  const [accounts, setAccounts] = useState(initialAccounts);

  function update(idx: number, changes: Partial<AccountRow>) {
    setAccounts(prev => prev.map((account, index) => index === idx ? { ...account, ...changes } : account));
  }

  function toggleAll(checked: boolean) {
    setAccounts(prev => prev.map(account => ({ ...account, included: checked })));
  }

  function handleDownload() {
    const today = new Date();
    const todayStr = String(today.getDate()).padStart(2, '0') + '/' + String(today.getMonth() + 1).padStart(2, '0') + '/' + today.getFullYear();
    const selected = accounts.filter(account => account.included);

    if (selected.length === 0) {
      return;
    }

    let csv = 'Account type,Name,Balance,Currency,Balance Date\n';

    for (const account of selected) {
      csv += [csvField(account.type), csvField(account.name), account.balance.toFixed(2), account.currency, todayStr].join(',') + '\n';
    }

    downloadCSV('sure-accounts.csv', csv);
  }

  const today = new Date();
  const todayStr = String(today.getDate()).padStart(2, '0') + '/' + String(today.getMonth() + 1).padStart(2, '0') + '/' + today.getFullYear();
  const includedCount = accounts.filter(account => account.included).length;

  return (
    <Panel title="Sure Accounts CSV">
      <p className="text-sm text-gray-400 mb-3">
        Balances computed from all transactions (Inflow − Outflow). You can override any balance with your actual current amount.
        Even if you have hidden accounts in YNAB, import them if they have transactions. You can hide them later in Sure.
      </p>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr>
              <th className="bg-gray-50 text-left p-2 border-b-2 border-gray-200">
                <input type="checkbox" className="w-4 h-4" checked={includedCount === accounts.length} onChange={(event) => toggleAll(event.target.checked)} />
              </th>
              <th className="bg-gray-50 font-semibold text-left p-2 border-b-2 border-gray-200">Account Type</th>
              <th className="bg-gray-50 font-semibold text-left p-2 border-b-2 border-gray-200">Name</th>
              <th className="bg-gray-50 font-semibold text-left p-2 border-b-2 border-gray-200">Balance</th>
              <th className="bg-gray-50 font-semibold text-left p-2 border-b-2 border-gray-200">Currency</th>
              <th className="bg-gray-50 font-semibold text-left p-2 border-b-2 border-gray-200">Balance Date</th>
            </tr>
          </thead>
          <tbody>
            {accounts.map((account, index) => (
              <tr key={index} className="hover:bg-gray-50" style={{ opacity: account.included ? 1 : 0.4 }}>
                <td className="p-2 border-b border-gray-100">
                  <input type="checkbox" className="w-4 h-4" checked={account.included} onChange={(event) => update(index, { included: event.target.checked })} />
                </td>
                <td className="p-2 border-b border-gray-100">
                  <select
                    className="p-1 border border-gray-300 rounded text-sm bg-gray-50"
                    value={account.type}
                    onChange={(event) => update(index, { type: event.target.value })}
                  >
                    {ACCOUNT_TYPES.map(accountType => <option key={accountType}>{accountType}</option>)}
                  </select>
                </td>
                <td className="p-2 border-b border-gray-100 whitespace-nowrap">{account.name}</td>
                <td className="p-2 border-b border-gray-100">
                  <input
                    type="number"
                    step="0.01"
                    value={account.balance}
                    onChange={(event) => update(index, { balance: parseFloat(event.target.value) || 0 })}
                    className={`p-1 border border-gray-300 rounded text-sm bg-gray-50 w-28 ${account.balance >= 0 ? 'text-green-500' : 'text-red-500'}`}
                  />
                </td>
                <td className="p-2 border-b border-gray-100">
                  <input
                    type="text"
                    value={account.currency}
                    onChange={(event) => update(index, { currency: event.target.value })}
                    className="p-1 border border-gray-300 rounded text-sm bg-gray-50 w-20"
                  />
                </td>
                <td className="p-2 border-b border-gray-100 whitespace-nowrap">{todayStr}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex items-center gap-3 mt-3">
        <button onClick={handleDownload} className="px-5 py-2 bg-blue-500 text-white rounded-lg font-medium hover:bg-blue-600 transition-colors">
          Download Accounts CSV
        </button>
        <span className="text-sm text-gray-400">{includedCount} of {accounts.length} accounts selected</span>
      </div>
    </Panel>
  );
}
