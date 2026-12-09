'use client';

import { useState } from 'react';
import { Connection, Device, ConnectionType, ConnectionProtocol } from '@/lib/types';
import { Pencil, Trash2, Check, X, PlusCircle, ChevronDown, ChevronUp } from 'lucide-react';

interface Props {
  connections: Connection[];
  devices: Device[];
  onUpdate: () => void;
}

const PROTOCOLS: ConnectionProtocol[] = ['Ethernet', 'PCIe', 'CXL', 'Fiber', 'Power', 'InfiniBand', 'USB', 'Other'];
const TYPES: ConnectionType[] = ['Physical', 'Logical'];

const protocolColors: Record<string, string> = {
  Ethernet:    'bg-blue-100 text-blue-800',
  PCIe:        'bg-orange-100 text-orange-800',
  CXL:         'bg-purple-100 text-purple-800',
  Fiber:       'bg-teal-100 text-teal-800',
  Power:       'bg-slate-100 text-slate-700',
  InfiniBand:  'bg-pink-100 text-pink-800',
  USB:         'bg-green-100 text-green-800',
  Other:       'bg-gray-100 text-gray-700',
};

const typeColors: Record<string, string> = {
  Physical: 'bg-emerald-100 text-emerald-800',
  Logical:  'bg-violet-100 text-violet-800',
};

const EMPTY = {
  from_device_id: '',
  to_device_id: '',
  connection_type: 'Physical' as ConnectionType,
  protocol: 'Ethernet' as ConnectionProtocol,
  port_from: '',
  port_to: '',
  notes: '',
};

export default function ConnectionsTable({ connections, devices, onUpdate }: Props) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState(EMPTY);
  const [adding, setAdding] = useState(false);
  const [addForm, setAddForm] = useState(EMPTY);
  const [filterType, setFilterType] = useState<'All' | ConnectionType>('All');

  const startEdit = (c: Connection) => {
    setEditingId(c.id);
    setEditForm({
      from_device_id: String(c.from_device_id),
      to_device_id: String(c.to_device_id),
      connection_type: c.connection_type,
      protocol: c.protocol,
      port_from: c.port_from || '',
      port_to: c.port_to || '',
      notes: c.notes || '',
    });
  };

  const saveEdit = async (id: number) => {
    await fetch(`/api/connections/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...editForm, from_device_id: Number(editForm.from_device_id), to_device_id: Number(editForm.to_device_id) }),
    });
    setEditingId(null);
    onUpdate();
  };

  const deleteConn = async (id: number) => {
    if (!confirm('Delete this connection?')) return;
    await fetch(`/api/connections/${id}`, { method: 'DELETE' });
    onUpdate();
  };

  const addConn = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch('/api/connections', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...addForm, from_device_id: Number(addForm.from_device_id), to_device_id: Number(addForm.to_device_id) }),
    });
    setAddForm(EMPTY);
    setAdding(false);
    onUpdate();
  };

  const filtered = filterType === 'All' ? connections : connections.filter(c => c.connection_type === filterType);

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex gap-2">
          {(['All', 'Physical', 'Logical'] as const).map(t => (
            <button key={t} onClick={() => setFilterType(t)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                filterType === t ? 'bg-slate-800 text-white' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
              }`}>
              {t} ({t === 'All' ? connections.length : connections.filter(c => c.connection_type === t).length})
            </button>
          ))}
        </div>
        <button onClick={() => setAdding(!adding)}
          className="flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-800 font-medium">
          <PlusCircle size={16} /> Add Connection
        </button>
      </div>

      {/* Add form */}
      {adding && (
        <form onSubmit={addConn} className="bg-blue-50 border border-blue-200 rounded-xl p-4 grid grid-cols-2 md:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">From Device *</label>
            <select required className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
              value={addForm.from_device_id} onChange={e => setAddForm({ ...addForm, from_device_id: e.target.value })}>
              <option value="">Select device…</option>
              {devices.map(d => <option key={d.id} value={d.id}>{d.hostname} ({d.rack_label})</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">To Device *</label>
            <select required className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
              value={addForm.to_device_id} onChange={e => setAddForm({ ...addForm, to_device_id: e.target.value })}>
              <option value="">Select device…</option>
              {devices.map(d => <option key={d.id} value={d.id}>{d.hostname} ({d.rack_label})</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Type</label>
            <select className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
              value={addForm.connection_type} onChange={e => setAddForm({ ...addForm, connection_type: e.target.value as ConnectionType })}>
              {TYPES.map(t => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Protocol</label>
            <select className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
              value={addForm.protocol} onChange={e => setAddForm({ ...addForm, protocol: e.target.value as ConnectionProtocol })}>
              {PROTOCOLS.map(p => <option key={p}>{p}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Port (From)</label>
            <input type="text" className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
              value={addForm.port_from} onChange={e => setAddForm({ ...addForm, port_from: e.target.value })} placeholder="e.g. Gi1/0/1" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Port (To)</label>
            <input type="text" className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
              value={addForm.port_to} onChange={e => setAddForm({ ...addForm, port_to: e.target.value })} placeholder="e.g. eth0" />
          </div>
          <div className="col-span-full">
            <label className="block text-xs font-medium text-slate-600 mb-1">Notes</label>
            <input type="text" className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
              value={addForm.notes} onChange={e => setAddForm({ ...addForm, notes: e.target.value })} />
          </div>
          <div className="col-span-full flex justify-end gap-3">
            <button type="button" onClick={() => setAdding(false)} className="text-sm text-slate-500 hover:text-slate-700">Cancel</button>
            <button type="submit" className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700">Add Connection</button>
          </div>
        </form>
      )}

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-slate-200 shadow-sm">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="bg-slate-800 text-white">
              {['Type', 'Protocol', 'From', 'Port', '→', 'To', 'Port', 'Notes', 'Actions'].map(h => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider whitespace-nowrap">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr><td colSpan={9} className="text-center py-10 text-slate-400">No connections yet.</td></tr>
            )}
            {filtered.map((c, idx) => {
              const isEditing = editingId === c.id;
              const rowBg = idx % 2 === 0 ? 'bg-white' : 'bg-slate-50';
              return (
                <tr key={c.id} className={`${rowBg} hover:bg-blue-50 transition-colors`}>
                  {isEditing ? (
                    <>
                      <td className="px-2 py-2">
                        <select className="border rounded px-2 py-1 text-xs" value={editForm.connection_type}
                          onChange={e => setEditForm({ ...editForm, connection_type: e.target.value as ConnectionType })}>
                          {TYPES.map(t => <option key={t}>{t}</option>)}
                        </select>
                      </td>
                      <td className="px-2 py-2">
                        <select className="border rounded px-2 py-1 text-xs" value={editForm.protocol}
                          onChange={e => setEditForm({ ...editForm, protocol: e.target.value as ConnectionProtocol })}>
                          {PROTOCOLS.map(p => <option key={p}>{p}</option>)}
                        </select>
                      </td>
                      <td className="px-2 py-2">
                        <select className="border rounded px-2 py-1 text-xs w-32" value={editForm.from_device_id}
                          onChange={e => setEditForm({ ...editForm, from_device_id: e.target.value })}>
                          {devices.map(d => <option key={d.id} value={d.id}>{d.hostname}</option>)}
                        </select>
                      </td>
                      <td className="px-2 py-2"><input className="border rounded px-2 py-1 text-xs w-24" value={editForm.port_from} onChange={e => setEditForm({ ...editForm, port_from: e.target.value })} /></td>
                      <td className="px-2 py-2 text-slate-400">→</td>
                      <td className="px-2 py-2">
                        <select className="border rounded px-2 py-1 text-xs w-32" value={editForm.to_device_id}
                          onChange={e => setEditForm({ ...editForm, to_device_id: e.target.value })}>
                          {devices.map(d => <option key={d.id} value={d.id}>{d.hostname}</option>)}
                        </select>
                      </td>
                      <td className="px-2 py-2"><input className="border rounded px-2 py-1 text-xs w-24" value={editForm.port_to} onChange={e => setEditForm({ ...editForm, port_to: e.target.value })} /></td>
                      <td className="px-2 py-2"><input className="border rounded px-2 py-1 text-xs w-36" value={editForm.notes} onChange={e => setEditForm({ ...editForm, notes: e.target.value })} /></td>
                      <td className="px-2 py-2">
                        <div className="flex gap-1">
                          <button onClick={() => saveEdit(c.id)} className="p-1 text-emerald-600 hover:text-emerald-800"><Check size={15} /></button>
                          <button onClick={() => setEditingId(null)} className="p-1 text-slate-500 hover:text-slate-700"><X size={15} /></button>
                        </div>
                      </td>
                    </>
                  ) : (
                    <>
                      <td className="px-4 py-3">
                        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${typeColors[c.connection_type]}`}>{c.connection_type}</span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${protocolColors[c.protocol] || 'bg-gray-100 text-gray-700'}`}>{c.protocol}</span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-mono text-xs text-slate-800">{c.from_hostname}</div>
                        <div className="text-xs text-slate-400">{c.from_rack}</div>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-500">{c.port_from || <span className="text-slate-300">—</span>}</td>
                      <td className="px-4 py-3 text-slate-400 font-bold">→</td>
                      <td className="px-4 py-3">
                        <div className="font-mono text-xs text-slate-800">{c.to_hostname}</div>
                        <div className="text-xs text-slate-400">{c.to_rack}</div>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-500">{c.port_to || <span className="text-slate-300">—</span>}</td>
                      <td className="px-4 py-3 text-xs text-slate-500 max-w-48 truncate">{c.notes || <span className="text-slate-300">—</span>}</td>
                      <td className="px-4 py-3">
                        <div className="flex gap-1">
                          <button onClick={() => startEdit(c)} className="p-1 text-slate-500 hover:text-slate-700"><Pencil size={14} /></button>
                          <button onClick={() => deleteConn(c.id)} className="p-1 text-red-400 hover:text-red-600"><Trash2 size={14} /></button>
                        </div>
                      </td>
                    </>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
