'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ChevronLeft, Plus, Trash2, Power, Code as Code2, Play } from 'lucide-react';
import { useFormsStore } from '@/lib/forms/store';
import { Button } from '@/components/aec/Button';
import { Chip } from '@/components/aec/Chip';
import { cn } from '@/lib/utils';
import type { AdvancedRule } from '@/lib/forms/types';

export default function RulesPage() {
  const params = useParams();
  const id = params?.id as string;
  const init = useFormsStore((s) => s.init);
  const form = useFormsStore((s) => s.getForm(id));
  const update = useFormsStore((s) => s.updateForm);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [scriptMode, setScriptMode] = useState(false);
  const [sampleValues, setSampleValues] = useState('{\n  "severity": "Critical"\n}');

  useEffect(() => { init(); }, [init]);
  useEffect(() => {
    if (form && !selectedId) setSelectedId(form.rules[0]?.id || null);
  }, [form, selectedId]);

  if (!form) return <div className="p-8 text-sm text-ink-500">Form not found</div>;

  const selected = form.rules.find((r) => r.id === selectedId);

  const addRule = () => {
    const newRule: AdvancedRule = {
      id: 'r_' + Math.random().toString(36).slice(2, 7),
      name: 'New rule', enabled: true, trigger: 'submit',
      conditions: '', actions: [],
    };
    update(id, (f) => ({ ...f, rules: [...f.rules, newRule] }));
    setSelectedId(newRule.id);
  };

  const patchRule = (p: Partial<AdvancedRule>) => {
    if (!selected) return;
    update(id, (f) => ({ ...f, rules: f.rules.map((r) => r.id === selected.id ? { ...r, ...p } : r) }));
  };

  const deleteRule = (rid: string) => update(id, (f) => ({ ...f, rules: f.rules.filter((r) => r.id !== rid) }));

  return (
    <div className="flex flex-col h-[calc(100vh-3.5rem)]">
      <div className="h-14 border-b border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-900 flex items-center px-4 gap-3">
        <Link href={`/forms/${id}`} className="h-8 w-8 rounded-lg hover:bg-ink-100 dark:hover:bg-ink-800 flex items-center justify-center text-ink-500"><ChevronLeft className="h-4 w-4" /></Link>
        <div className="flex-1 min-w-0">
          <div className="text-[11px] text-ink-500">{form.title}</div>
          <div className="font-display text-base font-semibold text-ink-900 dark:text-ink-50 truncate">Advanced rules editor</div>
        </div>
        <button onClick={() => setScriptMode(!scriptMode)} className={cn('h-8 px-3 rounded-lg text-xs font-medium border inline-flex items-center gap-1.5', scriptMode ? 'bg-ink-900 text-white border-ink-900 dark:bg-ink-700 dark:border-ink-700' : 'border-ink-200 dark:border-ink-700 text-ink-700 dark:text-ink-200')}><Code2 className="h-3.5 w-3.5" />Script mode</button>
      </div>

      <div className="flex-1 flex overflow-hidden">
        <aside className="w-72 border-r border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-900 flex flex-col">
          <div className="p-3 border-b border-ink-200 dark:border-ink-700">
            <Button size="sm" className="w-full" onClick={addRule}><Plus className="h-3.5 w-3.5" />New rule</Button>
          </div>
          <div className="flex-1 overflow-y-auto scrollbar-thin p-2 space-y-1">
            {form.rules.length === 0 && <div className="p-6 text-center text-xs text-ink-500">No rules yet.</div>}
            {form.rules.map((r) => (
              <div key={r.id} className={cn('group p-2.5 rounded-lg cursor-pointer border', r.id === selectedId ? 'border-brand bg-brand/5' : 'border-transparent hover:bg-ink-50 dark:hover:bg-ink-800')} onClick={() => setSelectedId(r.id)}>
                <div className="flex items-center justify-between gap-2">
                  <div className="text-sm font-medium text-ink-900 dark:text-ink-100 truncate">{r.name}</div>
                  <button onClick={(e) => { e.stopPropagation(); patchRule({ enabled: !r.enabled }); }} className={cn('h-5 w-8 rounded-full transition-colors shrink-0', r.enabled ? 'bg-brand' : 'bg-ink-300 dark:bg-ink-700')}>
                    <span className={cn('block h-4 w-4 rounded-full bg-white transition-all', r.enabled ? 'ml-4' : 'ml-0.5')} />
                  </button>
                </div>
                <div className="text-[10px] text-ink-500 mt-0.5 truncate">{r.trigger}{r.lastTriggered ? ` · last ${r.lastTriggered}` : ''}</div>
              </div>
            ))}
          </div>
        </aside>

        <main className="flex-1 overflow-y-auto p-6 bg-ink-50 dark:bg-ink-950">
          {selected ? (
            <div className="max-w-3xl mx-auto space-y-4">
              <div className="bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-700 rounded-2xl p-5 space-y-3">
                <input value={selected.name} onChange={(e) => patchRule({ name: e.target.value })} className="w-full font-display text-lg font-semibold bg-transparent outline-none text-ink-900 dark:text-ink-50" />
                <textarea value={selected.description || ''} onChange={(e) => patchRule({ description: e.target.value })} rows={2} placeholder="Description (optional)" className="w-full text-sm p-2.5 rounded-lg border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-800 focus:outline-none focus:ring-2 focus:ring-brand/30" />
                <div className="flex items-center gap-3">
                  <label className="text-xs font-medium text-ink-600 dark:text-ink-300">Trigger</label>
                  <select value={selected.trigger} onChange={(e) => patchRule({ trigger: e.target.value as any })} className="h-8 px-2.5 rounded border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-800 text-xs">
                    <option value="submit">When form is submitted</option>
                    <option value="change">When field changes</option>
                    <option value="section">When section is completed</option>
                    <option value="schedule">On schedule</option>
                  </select>
                  <button onClick={() => deleteRule(selected.id)} className="ml-auto h-8 w-8 rounded text-ink-400 hover:text-status-danger hover:bg-status-danger/10 flex items-center justify-center"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>

              {scriptMode ? (
                <div className="bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-700 rounded-2xl overflow-hidden">
                  <div className="px-4 py-2 border-b border-ink-200 dark:border-ink-700 text-[10px] uppercase tracking-wider text-ink-500 font-semibold flex items-center gap-2"><Code2 className="h-3.5 w-3.5" />JavaScript</div>
                  <textarea
                    value={selected.script || `// Types pre-loaded: form.fields, helpers: hide(), show(), setRequired(), setValue(), alert()\nif (form.fields.severity === 'Critical') {\n  alert('Supervisor review required');\n  setRequired('supervisor_signature');\n}`}
                    onChange={(e) => patchRule({ script: e.target.value })}
                    rows={18}
                    className="w-full p-4 font-mono text-xs bg-ink-950 text-ink-100 focus:outline-none"
                  />
                </div>
              ) : (
                <div className="bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-700 rounded-2xl p-5 space-y-4">
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-ink-500 font-semibold mb-2">Conditions</div>
                    <div className="rounded-lg border border-ink-200 dark:border-ink-700 p-3 bg-ink-50 dark:bg-ink-950/40 font-mono text-xs">
                      <input value={selected.conditions} onChange={(e) => patchRule({ conditions: e.target.value })} placeholder="e.g. severity == Critical AND photos.count > 0" className="w-full bg-transparent outline-none" />
                    </div>
                    <button className="text-[11px] text-brand font-medium mt-1.5">+ Add group</button>
                  </div>

                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-ink-500 font-semibold mb-2">Actions (in order)</div>
                    <div className="space-y-1.5">
                      {selected.actions.map((a, i) => (
                        <div key={i} className="flex items-center gap-2 p-2 rounded-lg border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-800">
                          <select value={a.action} onChange={(e) => patchRule({ actions: selected.actions.map((x, idx) => idx === i ? { ...x, action: e.target.value } : x) })} className="h-7 px-2 rounded border border-ink-200 dark:border-ink-700 text-xs bg-white dark:bg-ink-900">
                            {['show', 'hide', 'require', 'unrequire', 'setvalue', 'skipto', 'alert', 'email', 'webhook', 'endform'].map((x) => <option key={x}>{x}</option>)}
                          </select>
                          <input value={a.target || ''} onChange={(e) => patchRule({ actions: selected.actions.map((x, idx) => idx === i ? { ...x, target: e.target.value } : x) })} placeholder="target" className="w-32 h-7 px-2 rounded border border-ink-200 dark:border-ink-700 text-xs bg-white dark:bg-ink-900" />
                          <input value={a.value || ''} onChange={(e) => patchRule({ actions: selected.actions.map((x, idx) => idx === i ? { ...x, value: e.target.value } : x) })} placeholder="value" className="flex-1 h-7 px-2 rounded border border-ink-200 dark:border-ink-700 text-xs bg-white dark:bg-ink-900" />
                          <button onClick={() => patchRule({ actions: selected.actions.filter((_, idx) => idx !== i) })} className="text-ink-400 hover:text-status-danger"><Trash2 className="h-3.5 w-3.5" /></button>
                        </div>
                      ))}
                      <button onClick={() => patchRule({ actions: [...selected.actions, { action: 'show', target: '' }] })} className="text-xs text-brand font-medium inline-flex items-center gap-1"><Plus className="h-3 w-3" />Add action</button>
                    </div>
                  </div>

                  <div className="p-3 rounded-lg bg-brand/5 border border-brand/20 text-xs text-ink-700 dark:text-ink-200 italic">
                    <span className="font-medium">Plain-English summary:</span> When {selected.trigger === 'submit' ? 'the form is submitted' : 'a field changes'}, if {selected.conditions || '…'}, then {selected.actions.map((a) => `${a.action} ${a.target || ''}`).join(', ') || '…'}.
                  </div>
                </div>
              )}

              <div className="bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-700 rounded-2xl p-5">
                <div className="text-[10px] uppercase tracking-wider text-ink-500 font-semibold mb-2">Preview & test</div>
                <textarea value={sampleValues} onChange={(e) => setSampleValues(e.target.value)} rows={4} className="w-full p-2.5 rounded-lg border border-ink-200 dark:border-ink-700 bg-ink-950 text-ink-100 text-xs font-mono focus:outline-none" />
                <Button size="sm" variant="outline" className="mt-3"><Play className="h-3.5 w-3.5" />Test rule</Button>
              </div>
            </div>
          ) : (
            <div className="text-sm text-ink-500 p-12 text-center">Select a rule, or create a new one.</div>
          )}
        </main>
      </div>
    </div>
  );
}
