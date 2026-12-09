'use client';

import { useState } from 'react';
import { Log } from '@/lib/types';
import { ScrollText, ChevronDown, ChevronUp } from 'lucide-react';

interface Props {
  logs: Log[];
}

const eventColors: Record<string, string> = {
  CREATE: 'bg-emerald-100 text-emerald-800',
  UPDATE: 'bg-blue-100 text-blue-800',
  DELETE: 'bg-red-100 text-red-800',
  PING: 'bg-purple-100 text-purple-800',
  PING_ALL: 'bg-purple-100 text-purple-800',
  EXPORT: 'bg-amber-100 text-amber-800',
  ERROR: 'bg-red-200 text-red-900',
};

export default function LogsPanel({ logs }: Props) {
  const [open, setOpen] = useState(false);

  const errors = logs.filter((l) => l.event_type === 'ERROR');

  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-sm">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-6 py-4"
      >
        <span className="flex items-center gap-2 font-semibold text-slate-700">
          <ScrollText size={18} className="text-slate-500" />
          Activity Log
          {errors.length > 0 && (
            <span className="bg-red-100 text-red-700 text-xs px-2 py-0.5 rounded-full font-medium">
              {errors.length} error{errors.length !== 1 ? 's' : ''}
            </span>
          )}
        </span>
        {open ? <ChevronUp size={18} className="text-slate-400" /> : <ChevronDown size={18} className="text-slate-400" />}
      </button>

      {open && (
        <div className="px-6 pb-6">
          <div className="max-h-72 overflow-y-auto space-y-1.5">
            {logs.length === 0 && (
              <p className="text-sm text-slate-400 py-4 text-center">No activity yet.</p>
            )}
            {logs.map((log) => (
              <div key={log.id} className={`flex items-start gap-3 p-2 rounded-lg ${log.event_type === 'ERROR' ? 'bg-red-50' : 'bg-slate-50'}`}>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium whitespace-nowrap ${eventColors[log.event_type] || 'bg-slate-100 text-slate-700'}`}>
                  {log.event_type}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-slate-700 truncate">{log.message}</p>
                  {log.error_detail && (
                    <p className="text-xs text-red-600 mt-0.5 truncate">{log.error_detail}</p>
                  )}
                </div>
                <span className="text-xs text-slate-400 whitespace-nowrap">
                  {new Date(log.created_at).toLocaleTimeString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
