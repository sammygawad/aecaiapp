'use client';
import { ChevronRight, Plus, Import, CloudOff, CircleAlert, Check, Sun, Cloud, CloudDrizzle, Thermometer } from 'lucide-react';
import { usePreviewStore, elementProgress } from '@/lib/forms/preview-store';

const STATUS_LABEL: Record<string, { label: string; cls: string }> = {
  pending: { label: 'Pending', cls: 'bg-ink-100 text-ink-600 dark:bg-ink-700 dark:text-ink-300' },
  in_progress: { label: 'In progress', cls: 'bg-brand/10 text-brand' },
  complete: { label: 'Complete', cls: 'bg-status-successBg text-status-success' },
  inaccessible: { label: 'Inaccessible', cls: 'bg-status-warningBg text-status-warning' },
};

export function SiteInfoScreen({ onNext }: { onNext: () => void }) {
  const { weather, setWeather, offline, offlineQueue, elements, importLastInspection, values, setValue } = usePreviewStore();
  const importedCount = elements.filter((e) => e.audit.some((a) => a.action.startsWith('Imported from'))).length;

  const WeatherIcon = weather.condition === 'Clear' ? Sun : weather.condition === 'Rain' ? CloudDrizzle : Cloud;

  return (
    <>
      <div className="h-11 flex items-center gap-2 border-b border-ink-100 dark:border-ink-700 px-3">
        <div className="flex-1 text-[12px] font-semibold text-ink-900 dark:text-ink-50 text-center">Site info</div>
      </div>
      {offline && (
        <div className="bg-status-dangerBg text-status-danger text-[10px] px-4 py-1 flex items-center justify-between gap-1.5 border-b border-status-danger/20">
          <span className="inline-flex items-center gap-1.5"><CloudOff className="h-3 w-3" /> Offline</span>
          <span className="font-semibold">Queue: {offlineQueue} items</span>
        </div>
      )}
      <div className="flex-1 overflow-y-auto scrollbar-thin p-3 space-y-3">
        <div className="rounded-xl border border-ink-200 dark:border-ink-700 p-3">
          <Label>Site details</Label>
          <div className="mt-2 space-y-2">
            <Row k="Structure" v={(values['site'] as string) || 'Hammersmith Bridge'} />
            <Row k="Inspector" v={"Liam O'Connell"} />
            <Row k="Started" v={new Date().toLocaleTimeString()} />
          </div>
        </div>

        <div className="rounded-xl border border-ink-200 dark:border-ink-700 p-3">
          <div className="flex items-center justify-between">
            <Label>Weather &amp; conditions</Label>
            <WeatherIcon className="h-4 w-4 text-ink-500" />
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <div>
              <div className="text-[10px] text-ink-500">Condition</div>
              <select value={weather.condition} onChange={(e) => setWeather({ condition: e.target.value })} className="mt-0.5 w-full h-9 rounded-lg border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-900 px-2 text-[12px]">
                {['Clear', 'Overcast', 'Rain', 'Windy'].map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <div className="text-[10px] text-ink-500">Lighting</div>
              <div className="mt-0.5 flex gap-1">
                {(['Bright', 'Overcast', 'Low'] as const).map((l) => (
                  <button key={l} onClick={() => setWeather({ lighting: l })} className={`flex-1 h-9 rounded-lg text-[10px] font-semibold ${weather.lighting === l ? 'bg-brand text-white' : 'bg-ink-100 dark:bg-ink-700 text-ink-700 dark:text-ink-200'}`}>{l}</button>
                ))}
              </div>
            </div>
            <div>
              <div className="text-[10px] text-ink-500 flex items-center gap-1"><Thermometer className="h-3 w-3" /> Temperature</div>
              <div className="relative mt-0.5">
                <input type="number" value={weather.temperatureC} onChange={(e) => setWeather({ temperatureC: parseFloat(e.target.value) || 0 })} className="w-full h-9 pl-2 pr-8 rounded-lg border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-900 text-[12px]" />
                <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-ink-400">°C</span>
              </div>
            </div>
            <div>
              <div className="text-[10px] text-ink-500">Surface</div>
              <button onClick={() => setWeather({ surfaceDry: !weather.surfaceDry })} className={`mt-0.5 w-full h-9 rounded-lg text-[11px] font-semibold ${weather.surfaceDry ? 'bg-status-successBg text-status-success' : 'bg-status-warningBg text-status-warning'}`}>
                {weather.surfaceDry ? 'Dry' : 'Wet / damp'}
              </button>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-ink-200 dark:border-ink-700 p-3">
          <Label>Quick actions</Label>
          <div className="mt-2 space-y-1.5">
            <button onClick={importLastInspection} className="w-full h-9 rounded-lg border border-brand/30 bg-brand/5 text-brand text-[11px] font-semibold inline-flex items-center justify-center gap-1.5">
              <Import className="h-3.5 w-3.5" /> Import elements from last inspection
            </button>
            {importedCount > 0 && (
              <div className="text-[10px] text-status-success inline-flex items-center gap-1"><Check className="h-3 w-3" /> {importedCount} elements imported</div>
            )}
          </div>
        </div>
      </div>
      <div className="p-3 border-t border-ink-100 dark:border-ink-700">
        <button onClick={onNext} className="w-full h-11 rounded-xl bg-brand text-white text-[13px] font-semibold">
          Continue to elements →
        </button>
      </div>
    </>
  );
}

export function ElementsListScreen({ onBack, onOpen, onAdd, onSignoff }: { onBack: () => void; onOpen: (id: string) => void; onAdd: () => void; onSignoff: () => void }) {
  const { elements, offline, offlineQueue, importLastInspection } = usePreviewStore();
  const complete = elements.filter((e) => e.status === 'complete' || e.status === 'inaccessible').length;
  const ready = elements.length > 0 && complete === elements.length;

  return (
    <>
      <div className="h-11 flex items-center gap-2 border-b border-ink-100 dark:border-ink-700 px-3">
        <button onClick={onBack} className="h-8 px-2 text-[11px] text-ink-500">← Site info</button>
        <div className="flex-1 text-[12px] font-semibold text-ink-900 dark:text-ink-50 text-center">Elements</div>
        <span className="text-[10px] text-ink-500 tabular-nums">{complete} / {elements.length}</span>
      </div>
      {offline && (
        <div className="bg-status-dangerBg text-status-danger text-[10px] px-4 py-1 flex items-center justify-between gap-1.5 border-b border-status-danger/20">
          <span className="inline-flex items-center gap-1.5"><CloudOff className="h-3 w-3" /> Offline</span>
          <span className="font-semibold">Queue: {offlineQueue}</span>
        </div>
      )}
      <div className="flex-1 overflow-y-auto scrollbar-thin p-3 space-y-2">
        {elements.length === 0 && (
          <div className="rounded-xl border-2 border-dashed border-ink-200 dark:border-ink-700 p-5 text-center">
            <div className="text-[12px] font-semibold text-ink-900 dark:text-ink-50">No elements yet</div>
            <p className="text-[10px] text-ink-500 mt-1">Add elements or import from your last inspection.</p>
            <div className="mt-3 flex flex-col gap-1.5">
              <button onClick={onAdd} className="h-9 rounded-lg bg-brand text-white text-[11px] font-semibold inline-flex items-center justify-center gap-1"><Plus className="h-3.5 w-3.5" /> Add element</button>
              <button onClick={importLastInspection} className="h-9 rounded-lg border border-ink-200 dark:border-ink-700 text-[11px] font-medium text-ink-700 dark:text-ink-200 inline-flex items-center justify-center gap-1"><Import className="h-3.5 w-3.5" /> Import from last</button>
            </div>
          </div>
        )}
        {elements.map((el) => {
          const st = STATUS_LABEL[el.status];
          const prog = elementProgress(el);
          const critical = el.defects.some((d) => d.severity === 'Critical');
          return (
            <button key={el.id} onClick={() => onOpen(el.id)} className="w-full text-left rounded-xl border border-ink-200 dark:border-ink-700 p-3 active:bg-ink-50 dark:active:bg-ink-800">
              <div className="flex items-start gap-2.5">
                <div className="relative h-10 w-10 shrink-0">
                  <svg viewBox="0 0 40 40" className="h-full w-full -rotate-90">
                    <circle cx="20" cy="20" r="17" className="stroke-ink-200 dark:stroke-ink-700" strokeWidth="3" fill="none" />
                    <circle cx="20" cy="20" r="17" className={critical ? 'stroke-status-danger' : 'stroke-brand'} strokeWidth="3" fill="none" strokeLinecap="round" strokeDasharray={2 * Math.PI * 17} strokeDashoffset={(2 * Math.PI * 17) * (1 - prog / 100)} />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-ink-900 dark:text-ink-50">{prog}</div>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[12px] font-semibold text-ink-900 dark:text-ink-50 truncate">{el.elementId}</span>
                    <span className="text-[10px] text-ink-500">·</span>
                    <span className="text-[11px] text-ink-600 dark:text-ink-300">{el.elementType}</span>
                  </div>
                  <div className="text-[11px] text-ink-500 truncate">{el.location || 'Location pending'}</div>
                  <div className="mt-1 flex items-center gap-1.5 flex-wrap">
                    <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-semibold ${st.cls}`}>{st.label}</span>
                    {el.defects.length > 0 && (
                      <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-ink-100 dark:bg-ink-700 text-ink-600 dark:text-ink-300">{el.defects.length} defects</span>
                    )}
                    {critical && <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-status-dangerBg text-status-danger font-semibold inline-flex items-center gap-0.5"><CircleAlert className="h-2.5 w-2.5" /> Critical</span>}
                    {el.photos.length > 0 && <span className="text-[9px] text-ink-500">{el.photos.length} photos</span>}
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-ink-300 mt-1" />
              </div>
            </button>
          );
        })}
        {elements.length > 0 && (
          <button onClick={onAdd} className="w-full h-10 rounded-xl border-2 border-dashed border-ink-300 dark:border-ink-600 text-[11px] text-ink-500 inline-flex items-center justify-center gap-1">
            <Plus className="h-3.5 w-3.5" /> Add element
          </button>
        )}
      </div>
      <div className="p-3 border-t border-ink-100 dark:border-ink-700">
        <button disabled={!ready} onClick={onSignoff} className={`w-full h-11 rounded-xl text-[13px] font-semibold ${ready ? 'bg-brand text-white' : 'bg-ink-200 text-ink-400 dark:bg-ink-700'}`}>
          Continue to sign-off →
        </button>
      </div>
    </>
  );
}

function Label({ children }: any) {
  return <div className="text-[10px] uppercase text-ink-500 font-semibold tracking-wider">{children}</div>;
}
function Row({ k, v }: any) {
  return <div className="flex justify-between text-[12px]"><span className="text-ink-500">{k}</span><span className="text-ink-900 dark:text-ink-50 font-medium">{v}</span></div>;
}
