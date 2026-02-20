import { useState, useMemo, useCallback } from 'react';
import type { RawRow, DateFormat, SignConvention } from './types';
import { SURE_FIELDS } from './constants';
import { convert, buildCategories, buildAccounts } from './utils/converter';
import DropZone from './components/DropZone';
import DataPreview from './components/DataPreview';
import ColumnMapping from './components/ColumnMapping';
import ConversionOptions from './components/ConversionOptions';
import OutputPreview from './components/OutputPreview';
import CategoriesPanel from './components/CategoriesPanel';
import AccountsPanel from './components/AccountsPanel';

function buildDefaultMapping(headers: string[]): Record<string, string> {
  const mapping: Record<string, string> = {};

  for (const field of SURE_FIELDS) {
    if (field.defaultCol === '__computed__') {
      mapping[field.sure] = '__computed__';
    } else {
      mapping[field.sure] = headers.includes(field.defaultCol) ? field.defaultCol : '';
    }
  }

  return mapping;
}

export default function App() {
  const [headers, setHeaders] = useState<string[]>([]);
  const [rawRows, setRawRows] = useState<RawRow[]>([]);
  const [fileKey, setFileKey] = useState(0);
  const [mapping, setMapping] = useState<Record<string, string>>({});
  const [dateFormat, setDateFormat] = useState<DateFormat>('DD/MM/YYYY');
  const [signConvention, setSignConvention] = useState<SignConvention>('inflow_positive');
  const [excludeTransfers, setExcludeTransfers] = useState(false);

  const handleFileLoaded = useCallback((newHeaders: string[], rows: RawRow[]) => {
    setHeaders(newHeaders);
    setRawRows(rows);
    setFileKey(prev => prev + 1);
    setMapping(buildDefaultMapping(newHeaders));
  }, []);

  const handleMappingChange = useCallback((field: string, value: string) => {
    setMapping(prev => ({ ...prev, [field]: value }));
  }, []);

  const handleOptionChange = useCallback((key: string, value: string | boolean) => {
    if (key === 'dateFormat') {
      setDateFormat(value as DateFormat);
    } else if (key === 'signConvention') {
      setSignConvention(value as SignConvention);
    } else if (key === 'excludeTransfers') {
      setExcludeTransfers(value as boolean);
    }
  }, []);

  const convertedRows = useMemo(
    () => rawRows.length > 0 ? convert(rawRows, mapping, dateFormat, signConvention, excludeTransfers) : [],
    [rawRows, mapping, dateFormat, signConvention, excludeTransfers],
  );

  const categoryData = useMemo(() => rawRows.length > 0 ? buildCategories(rawRows) : [], [rawRows]);
  const accountData = useMemo(() => rawRows.length > 0 ? buildAccounts(rawRows) : [], [rawRows]);

  const hasData = rawRows.length > 0;

  return (
    <div className="max-w-[1100px] mx-auto p-8 min-h-screen font-sans text-gray-900">
      <h1 className="text-2xl font-semibold mb-2">YNAB &rarr; Sure CSV Converter</h1>
      <p className="text-sm text-gray-500 mb-6">
        Export your YNAB data first:{' '}
        <a
          href="https://support.ynab.com/en_us/how-to-export-plan-data-Sy_CouWA9"
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-500 underline hover:text-blue-600"
        >
          How to Export Plan Data
        </a>
      </p>

      <DropZone onFileLoaded={handleFileLoaded} />

      {hasData && (
        <>
          <DataPreview headers={headers} rows={rawRows} />

          <h2 className="text-lg font-semibold text-gray-700 mt-8 mb-4">Step 1 &mdash; Accounts</h2>
          <AccountsPanel key={fileKey} initialAccounts={accountData} />

          <h2 className="text-lg font-semibold text-gray-700 mt-8 mb-4">Step 2 &mdash; Categories</h2>
          <CategoriesPanel key={fileKey} initialCategories={categoryData} />

          <h2 className="text-lg font-semibold text-gray-700 mt-8 mb-4">Step 3 &mdash; Transactions</h2>
          <ColumnMapping headers={headers} mapping={mapping} onMappingChange={handleMappingChange} />
          <ConversionOptions
            dateFormat={dateFormat}
            signConvention={signConvention}
            excludeTransfers={excludeTransfers}
            onChange={handleOptionChange}
          />
          <OutputPreview convertedRows={convertedRows} />
        </>
      )}
    </div>
  );
}
