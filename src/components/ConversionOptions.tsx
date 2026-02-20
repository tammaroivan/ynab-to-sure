import type { DateFormat, SignConvention } from '../types';
import Panel from './Panel';

interface Props {
  dateFormat: DateFormat
  signConvention: SignConvention
  excludeTransfers: boolean
  onChange: (key: string, value: string | boolean) => void
}

export default function ConversionOptions({ dateFormat, signConvention, excludeTransfers, onChange }: Props) {
  return (
    <Panel title="Options">
      <div className="grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-4">
        <div>
          <label className="block text-sm text-gray-500 mb-1">Date format</label>
          <select
            className="w-full p-2 border border-gray-300 rounded-md text-sm bg-gray-50"
            value={dateFormat}
            onChange={(event) => onChange('dateFormat', event.target.value)}
          >
            <option value="DD/MM/YYYY">DD/MM/YYYY (keep as-is)</option>
            <option value="MM/DD/YYYY">MM/DD/YYYY</option>
            <option value="YYYY-MM-DD">YYYY-MM-DD</option>
          </select>
        </div>
        <div>
          <label className="block text-sm text-gray-500 mb-1">Amount sign convention</label>
          <select
            className="w-full p-2 border border-gray-300 rounded-md text-sm bg-gray-50"
            value={signConvention}
            onChange={(event) => onChange('signConvention', event.target.value)}
          >
            <option value="inflow_positive">Inflow +, Outflow −</option>
            <option value="inflow_negative">Inflow −, Outflow +</option>
          </select>
        </div>
        <div>
          <label className="block text-sm text-gray-500 mb-1">Exclude transfers</label>
          <div className="flex items-center gap-2 mt-1">
            <input
              type="checkbox"
              className="w-4 h-4"
              checked={excludeTransfers}
              onChange={(event) => onChange('excludeTransfers', event.target.checked)}
            />
            <span className="text-sm text-gray-600">Filter rows where Payee starts with "Transfer :"</span>
          </div>
        </div>
      </div>
    </Panel>
  );
}
