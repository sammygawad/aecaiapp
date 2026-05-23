'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, Plus, Search, Trash2, Download, Upload, Database } from 'lucide-react';
import { useFormsStore } from '@/lib/forms/store';
import { Button } from '@/components/aec/Button';
import { cn } from '@/lib/utils';
import type { Lookup } from '@/lib/forms/types';

export default function LookupsPage() {
  const init = useFormsStore((s) => s.init);
  const lookups = useFormsStore((s) => s.lookups);
  const upsert = useFormsStore((s) => s.upsertLookup);
  const del = useFormsStore((s) => s.deleteLookup);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [q, setQ] = useState('');

  useEffect(() => { init(); }, [init]);
  useEffect(() => {
    if (!selectedId && lookups[0]) setSelectedId(lookups[0].id);
  }, [lookups, selectedId]);

  const selected = lookups.find((l) => l.id === selectedId);
  const filtered = lookups.filter((l) => l.name.toLowerCase().includes(q.toLowerCase()));

  const createLookup = () => {
    const id = 'lk_' + Math.random().toString(36).slice(2, 7);
    const l: Lookup = { id, name: 'Untitled lookup', columns: ['id', 'name'], primaryKey: 'id', rows: [] };
    upsert(l);
    setSelectedId(id);
  };

  const patchSelected = (p: Partial<Lookup>) => {
    if (!selected) return;
    upsert({ ...selected, ...p });
  };

  const addColumn = () => {
    if (!selected) return;
    const name = 'column_' + (selected.columns.length + 1);
    patchSelected({ columns: [...selected.columns, name] });
  };

  const renameColumn = (idx: number, name: string) => {
    if (!selected) return;
    const cols = [...selected.columns];
    const old = cols[idx];
    cols[idx] = name;
    const rows = selected.rows.map((r) => {
      const nr = { ...r };
      nr[name] = nr[old] || '';
      if (name !== old) delete nr[old];
      return nr;
    });
    patchSelected({ columns: cols, rows, primaryKey: selected.primaryKey === old ? name : selected.primaryKey });
  };

  const deleteColumn = (idx: number) => {
    if (!selected) return;
    const col = selected.columns[idx];
    const cols = selected.columns.filter((_, i) => i !== idx);
    const rows = selected.rows.map((r) => {
      const nr = { ...r };
      delete nr[col];
      return nr;
    });
    patchSelected({ columns: cols, rows });
  };

  const addRow = () => {
    if (!selected) return;
    const empty: Record<string, string> = {};
    selected.columns.forEach((c) => { empty[c] = ''; });
    patchSelected({ rows: [...selected.rows, empty] });
  };

  const updateCell = (rowIdx: number, col: string, val: string) => {
    if (!selected) return;
    const rows = selected.rows.map((r, i) => i === rowIdx ? { ...r, [col]: val } : r);
    patchSelected({ rows });
  };

  const deleteRow = (rowIdx: number) => {
    if (!selected) return;
    patchSelected({ rows: selected.rows.filter((_, i) => i !== rowIdx) });
  };

  const exportCsv = () => {
    if (!selected) return;
    const header = selected.columns.join(',');
    const body = selected.rows.map((r) => selected.columns.map((c) => `"${(r[c] || '').replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([header + '\n' + body], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = selected.name + '.csv'; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-3.5rem)]">
      <div className="h-14 border-b border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-900 flex items-center px-4 gap-3">
        <Link href="/forms" className="h-8 w-8 rounded-lg hover:bg-ink-100 dark:hover:bg-ink-800 flex items-center justify-center text-ink-500"><ChevronLeft className="h-4 w-4" /></Link>
        <div className="flex-1 min-w-0">
          <div className="text-[11px] text-ink-500">Forms</div>
          <div className="font-display text-base font-semibold text-ink-900 dark:text-ink-50">Lookup lists</div>
        </div>
        <Button size="sm" onClick={createLookup}><Plus className="h-3.5 w-3.5" />New lookup</Button>
      </div>

      <div className="flex flex-1 overflow-hidden">
        <aside className="w-72 border-r border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-900 flex flex-col">
          <div className="p-3 border-b border-ink-200 dark:border-ink-700">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-ink-400" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search lookups" className="w-full h-8 pl-8 pr-3 text-xs rounded-lg border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-800 focus:outline-none focus:ring-2 focus:ring-brand/30" />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {filtered.length === 0 && (
              <div className="p-6 text-center text-xs text-ink-500">No lookups yet.</div>
            )}
            {filtered.map((l) => (
              <button
                key={l.id}
                onClick={() => setSelectedId(l.id)}
                className={cn('w-full text-left p-3 rounded-lg border transition-colors', l.id === selectedId ? 'border-brand bg-brand/5' : 'border-transparent hover:bg-ink-50 dark:hover:bg-ink-800')}
              >
                <div className="flex items-start gap-2">
                  <Database className="h-4 w-4 text-ink-400 mt-0.5 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium text-ink-900 dark:text-ink-100 truncate">{l.name}</div>
                    <div className="text-[10px] text-ink-500 tabular-nums mt-0.5">{l.rows.length} rows · {l.columns.length} cols</div>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </aside>

        <main className="flex-1 overflow-hidden flex flex-col bg-ink-50 dark:bg-ink-950">
          {selected ? (
            <>
              <div className="border-b border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-900 px-6 py-4 flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0 space-y-2">
                  <input
                    value={selected.name}
                    onChange={(e) => patchSelected({ name: e.target.value })}
                    className="w-full font-display text-xl font-bold bg-transparent outline-none text-ink-900 dark:text-ink-50"
                  />
                  <input
                    value={selected.description || ''}
                    onChange={(e) => patchSelected({ description: e.target.value })}
                    placeholder="Description (optional)"
                    className="w-full text-sm bg-transparent outline-none text-ink-600 dark:text-ink-300 placeholder:text-ink-400"
                  />
                  <div className="flex items-center gap-3 pt-1">
                    <label className="text-[11px] font-medium text-ink-600 dark:text-ink-300">Primary key</label>
                    <select value={selected.primaryKey} onChange={(e) => patchSelected({ primaryKey: e.target.value })} className="h-7 px-2 rounded border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-800 text-xs">
                      {selected.columns.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Button size="sm" variant="outline" onClick={exportCsv}><Download className="h-3.5 w-3.5" />Export CSV</Button>
                  <Button size="sm" variant="outline"><Upload className="h-3.5 w-3.5" />Import</Button>
                  <button onClick={() => { if (confirm('Delete this lookup?')) { del(selected.id); setSelectedId(null); } }} className="h-8 w-8 rounded-lg border border-ink-200 dark:border-ink-700 text-ink-400 hover:text-status-danger hover:border-status-danger/40 flex items-center justify-center">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-auto p-6">
                <div className="bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-700 rounded-2xl overflow-hidden">
                  <table className="w-full text-sm">
                    <thead className="bg-ink-50 dark:bg-ink-950/40 border-b border-ink-200 dark:border-ink-700">
                      <tr>
                        <th className="w-10 px-3 py-2 text-[10px] uppercase tracking-wider text-ink-500 font-semibold text-left">#</th>
                        {selected.columns.map((col, idx) => (
                          <th key={idx} className="px-3 py-2 text-left">
                            <div className="flex items-center gap-1.5">
                              <input
                                value={col}
                                onChange={(e) => renameColumn(idx, e.target.value)}
                                className="text-[10px] uppercase tracking-wider text-ink-700 dark:text-ink-200 font-semibold bg-transparent outline-none focus:ring-1 focus:ring-brand/30 rounded px-1"
                              />
                              {col === selected.primaryKey && <span className="text-[9px] text-brand font-bold">PK</span>}
                              <button onClick={() => deleteColumn(idx)} className="ml-auto text-ink-400 hover:text-status-danger opacity-0 group-hover:opacity-100"><Trash2 className="h-3 w-3" /></button>
                            </div>
                          </th>
                        ))}
                        <th className="w-10 px-3 py-2">
                          <button onClick={addColumn} className="h-6 w-6 rounded hover:bg-ink-100 dark:hover:bg-ink-800 text-ink-500 flex items-center justify-center"><Plus className="h-3.5 w-3.5" /></button>
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {selected.rows.map((row, rIdx) => (
                        <tr key={rIdx} className="group border-b border-ink-100 dark:border-ink-800 hover:bg-ink-50/60 dark:hover:bg-ink-950/30">
                          <td className="px-3 py-1.5 text-[11px] text-ink-400 tabular-nums">{rIdx + 1}</td>
                          {selected.columns.map((col) => (
                            <td key={col} className="px-1 py-1">
                              <input
                                value={row[col] || ''}
                                onChange={(e) => updateCell(rIdx, col, e.target.value)}
                                className="w-full h-7 px-2 rounded text-xs bg-transparent border border-transparent focus:border-brand/40 focus:bg-white dark:focus:bg-ink-800 outline-none"
                              />
                            </td>
                          ))}
                          <td className="px-2">
                            <button onClick={() => deleteRow(rIdx)} className="text-ink-300 hover:text-status-danger opacity-0 group-hover:opacity-100"><Trash2 className="h-3 w-3" /></button>
                          </td>
                        </tr>
                      ))}
                      <tr>
                        <td colSpan={selected.columns.length + 2} className="px-3 py-2">
                          <button onClick={addRow} className="text-xs text-brand font-medium inline-flex items-center gap-1 hover:underline">
                            <Plus className="h-3 w-3" />Add row
                          </button>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="mt-4 text-[11px] text-ink-500 tabular-nums">
                  {selected.rows.length} rows · {selected.columns.length} columns
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center p-12">
              <div className="text-center">
                <div className="h-12 w-12 rounded-2xl bg-brand/10 text-brand flex items-center justify-center mx-auto mb-3">
                  <Database className="h-6 w-6" />
                </div>
                <div className="font-display text-base font-semibold text-ink-900 dark:text-ink-50">No lookup selected</div>
                <div className="text-sm text-ink-500 mt-1">Select a lookup on the left, or create a new one.</div>
                <Button size="sm" className="mt-4" onClick={createLookup}><Plus className="h-3.5 w-3.5" />New lookup</Button>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
