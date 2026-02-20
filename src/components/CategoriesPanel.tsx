import { useState } from 'react';
import type { CategoryRow } from '../types';
import { CLASSIFICATIONS } from '../constants';
import { csvField } from '../utils/csv';
import { downloadCSV } from '../utils/download';
import Panel from './Panel';

export default function CategoriesPanel({ initialCategories }: { initialCategories: CategoryRow[] }) {
  const [categories, setCategories] = useState(initialCategories);

  function update(idx: number, changes: Partial<CategoryRow>) {
    setCategories(prev => prev.map((cat, index) => index === idx ? { ...cat, ...changes } : cat));
  }

  function toggleAll(checked: boolean) {
    setCategories(prev => prev.map(cat => ({ ...cat, included: checked })));
  }

  function handleDownload() {
    const selected = categories.filter(cat => cat.included);

    if (selected.length === 0) {
      return;
    }

    let csv = 'name,color,parent_category,classification,lucide_icon\n';

    for (const cat of selected) {
      csv += [csvField(cat.name), cat.color, csvField(cat.parent), cat.classification, ''].join(',') + '\n';
    }

    downloadCSV('sure-categories.csv', csv);
  }

  const includedCount = categories.filter(cat => cat.included).length;

  return (
    <Panel title="Sure Categories CSV">
      <p className="text-sm text-gray-400 mb-3">
        Categories extracted from YNAB Category Groups and Categories. Set classification and color, then download.
      </p>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr>
              <th className="bg-gray-50 text-left p-2 border-b-2 border-gray-200">
                <input type="checkbox" className="w-4 h-4" checked={includedCount === categories.length} onChange={(event) => toggleAll(event.target.checked)} />
              </th>
              <th className="bg-gray-50 font-semibold text-left p-2 border-b-2 border-gray-200">Name</th>
              <th className="bg-gray-50 font-semibold text-left p-2 border-b-2 border-gray-200">Parent</th>
              <th className="bg-gray-50 font-semibold text-left p-2 border-b-2 border-gray-200">Classification</th>
              <th className="bg-gray-50 font-semibold text-left p-2 border-b-2 border-gray-200">Color</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((category, index) => {
              const isParent = !category.parent;

              return (
                <tr key={index} className="hover:bg-gray-50" style={{ opacity: category.included ? 1 : 0.4, fontWeight: isParent ? 600 : 400 }}>
                  <td className="p-2 border-b border-gray-100">
                    <input type="checkbox" className="w-4 h-4" checked={category.included} onChange={(event) => update(index, { included: event.target.checked })} />
                  </td>
                  <td className="p-2 border-b border-gray-100 whitespace-nowrap">
                    {!isParent && <span>&nbsp;&nbsp;&nbsp;&nbsp;</span>}{category.name}
                  </td>
                  <td className="p-2 border-b border-gray-100 whitespace-nowrap">{category.parent}</td>
                  <td className="p-2 border-b border-gray-100">
                    <select
                      className="p-1 border border-gray-300 rounded text-sm bg-gray-50"
                      value={category.classification}
                      onChange={(event) => update(index, { classification: event.target.value })}
                    >
                      {CLASSIFICATIONS.map(classification => <option key={classification}>{classification}</option>)}
                    </select>
                  </td>
                  <td className="p-2 border-b border-gray-100">
                    <input
                      type="color"
                      value={category.color}
                      onChange={(event) => update(index, { color: event.target.value })}
                      className="w-10 h-6 border border-gray-300 rounded p-px cursor-pointer"
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="flex items-center gap-3 mt-3">
        <button onClick={handleDownload} className="px-5 py-2 bg-blue-500 text-white rounded-lg font-medium hover:bg-blue-600 transition-colors">
          Download Categories CSV
        </button>
        <span className="text-sm text-gray-400">{includedCount} of {categories.length} categories selected</span>
      </div>
    </Panel>
  );
}
