import type { RawRow } from '../types';
import Panel from './Panel';

export default function DataPreview({ headers, rows }: { headers: string[]; rows: RawRow[] }) {
  const previewRows = rows.slice(0, 10);

  return (
    <Panel title="YNAB Data Preview">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr>
              {headers.map(header => <th key={header} className="bg-gray-50 font-semibold text-left p-2 border-b-2 border-gray-200 whitespace-nowrap">{header}</th>)}
            </tr>
          </thead>
          <tbody>
            {previewRows.map((row, rowIndex) => (
              <tr key={rowIndex} className="hover:bg-gray-50">
                {headers.map(header => <td key={header} className="p-2 border-b border-gray-100 whitespace-nowrap">{row[header] || ''}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}
