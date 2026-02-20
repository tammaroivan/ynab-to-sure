import { useRef, useState } from 'react';
import type { RawRow } from '../types';
import { parseCSV } from '../utils/csv';

interface Props {
  onFileLoaded: (headers: string[], rows: RawRow[], fileName: string) => void
}

export default function DropZone({ onFileLoaded }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [fileName, setFileName] = useState('');

  function handleFile(file: File | undefined) {
    if (!file) {
      return;
    }

    setFileName(file.name);
    const reader = new FileReader();

    reader.onload = (event) => {
      const rows = parseCSV(event.target!.result as string);

      if (rows.length < 2) {
        return;
      }

      const headers = rows[0];
      const dataRows = rows.slice(1).map(rawRow => {
        const obj: RawRow = {};

        headers.forEach((header, colIndex) => (obj[header] = (rawRow[colIndex] || '').trim()));

        return obj;
      });

      onFileLoaded(headers, dataRows, file.name);
    };
    reader.readAsText(file);
  }

  return (
    <div
      className={`border-2 border-dashed rounded-xl p-12 text-center cursor-pointer mb-6 bg-white transition-colors ${
        dragOver ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-blue-500'
      }`}
      onClick={() => inputRef.current?.click()}
      onDragOver={(event) => {
        event.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(event) => {
        event.preventDefault();
        setDragOver(false);
        handleFile(event.dataTransfer.files[0]);
      }}
    >
      <p className="text-gray-400 mb-1">Drag & drop your YNAB Register CSV here</p>
      <p className="text-gray-400">
        or <span className="text-blue-500 underline">browse for file</span>
      </p>
      <input ref={inputRef} type="file" accept=".csv" className="hidden" onChange={(event) => handleFile(event.target.files?.[0])} />
      {fileName && <p className="mt-2 font-medium text-gray-800">{fileName}</p>}
    </div>
  );
}
