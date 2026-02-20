import type { ConvertedRow } from '../types';
import { SURE_FIELDS } from '../constants';
import { generateCSV } from '../utils/csv';
import { downloadCSV } from '../utils/download';
import Panel from './Panel';

export default function OutputPreview({ convertedRows }: { convertedRows: ConvertedRow[] }) {
  const sureColumns = SURE_FIELDS.map(field => field.sure);
  const previewRows = convertedRows.slice(0, 15);

  function handleDownload() {
    const csv = generateCSV(sureColumns, convertedRows);

    downloadCSV('sure-import.csv', csv);
  }

  return (
    <Panel title="Sure Transactions CSV Preview">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr>
              {sureColumns.map(col => <th key={col} className="bg-gray-50 font-semibold text-left p-2 border-b-2 border-gray-200 whitespace-nowrap">{col}</th>)}
            </tr>
          </thead>
          <tbody>
            {previewRows.map((row, rowIndex) => (
              <tr key={rowIndex} className="hover:bg-gray-50">
                {sureColumns.map(col => {
                  const value = row[col] || '';
                  let colorClass = '';

                  if (col === 'Amount') {
                    const amount = parseFloat(value);

                    if (amount > 0) {
                      colorClass = 'text-green-500';
                    } else if (amount < 0) {
                      colorClass = 'text-red-500';
                    }
                  }

                  return <td key={col} className={`p-2 border-b border-gray-100 whitespace-nowrap ${colorClass}`}>{value}</td>;
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex items-center gap-3 mt-3">
        <button onClick={handleDownload} className="px-5 py-2 bg-blue-500 text-white rounded-lg font-medium hover:bg-blue-600 transition-colors">
          Download Transactions CSV
        </button>
        <span className="text-sm text-gray-400">{convertedRows.length} rows</span>
      </div>
    </Panel>
  );
}
