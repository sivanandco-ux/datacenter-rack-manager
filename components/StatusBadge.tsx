'use client';

import { PingStatus } from '@/lib/types';

interface Props {
  status: PingStatus;
  latency?: number | null;
}

export default function StatusBadge({ status, latency }: Props) {
  const config = {
    up: { bg: 'bg-emerald-100', text: 'text-emerald-800', dot: 'bg-emerald-500', label: 'Up' },
    degraded: { bg: 'bg-amber-100', text: 'text-amber-800', dot: 'bg-amber-500', label: 'Degraded' },
    down: { bg: 'bg-red-100', text: 'text-red-800', dot: 'bg-red-500', label: 'Down' },
    unknown: { bg: 'bg-slate-100', text: 'text-slate-600', dot: 'bg-slate-400', label: 'Unknown' },
  };

  const c = config[status] || config.unknown;

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ${c.bg} ${c.text}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${c.dot}`} />
      {c.label}
      {status === 'up' && latency ? ` · ${latency}ms` : ''}
      {status === 'degraded' && latency ? ` · ${latency}ms` : ''}
    </span>
  );
}
