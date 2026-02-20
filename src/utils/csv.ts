export function parseCSV(text: string): string[][] {
  const rows: string[][] = [];
  const fields: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];

    if (inQuotes) {
      if (char === '"') {
        if (i + 1 < text.length && text[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        current += char;
      }
    } else {
      if (char === '"') {
        inQuotes = true;
      } else if (char === ',') {
        fields.push(current);
        current = '';
      } else if (char === '\n' || char === '\r') {
        fields.push(current);
        current = '';

        if (fields.length > 0) {
          rows.push([...fields]);
        }

        fields.length = 0;

        if (char === '\r' && i + 1 < text.length && text[i + 1] === '\n') {
          i++;
        }
      } else {
        current += char;
      }
    }
  }

  fields.push(current);

  if (fields.some(field => field.length > 0)) {
    rows.push([...fields]);
  }

  return rows;
}

export function csvField(value: string): string {
  if (value.includes(',') || value.includes('"') || value.includes('\n')) {
    return '"' + value.replace(/"/g, '""') + '"';
  }

  return value;
}

export function generateCSV(headers: string[], rows: Record<string, string>[]): string {
  let csv = headers.join(',') + '\n';

  for (const row of rows) {
    csv += headers.map(header => csvField(row[header] || '')).join(',') + '\n';
  }

  return csv;
}
