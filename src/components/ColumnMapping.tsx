import { SURE_FIELDS } from '../constants';
import Panel from './Panel';

interface Props {
  headers: string[]
  mapping: Record<string, string>
  onMappingChange: (field: string, value: string) => void
}

export default function ColumnMapping({ headers, mapping, onMappingChange }: Props) {
  return (
    <Panel title="Column Mapping">
      <div className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-3">
        {SURE_FIELDS.map(field => (
          <div key={field.sure}>
            <label className="block text-xs text-gray-500 mb-1">
              {field.sure}{field.sure === 'Amount' ? ' (auto-computed)' : ''}
            </label>
            <select
              className="w-full p-1.5 border border-gray-300 rounded-md text-sm bg-gray-50"
              value={mapping[field.sure] || ''}
              onChange={(event) => onMappingChange(field.sure, event.target.value)}
            >
              {field.sure === 'Amount' ? (
                <>
                  <option value="__computed__">Auto: Inflow − Outflow</option>
                  {headers.map(header => <option key={header} value={header}>{header}</option>)}
                </>
              ) : (
                <>
                  <option value="">— none —</option>
                  {headers.map(header => <option key={header} value={header}>{header}</option>)}
                </>
              )}
            </select>
          </div>
        ))}
      </div>
    </Panel>
  );
}
