'use client';

import { useState } from 'react';
import { Device, Rack } from '@/lib/types';
import StatusBadge from './StatusBadge';
import { Pencil, Trash2, Wifi, Check, X } from 'lucide-react';

interface Props {
  devices: Device[];
  racks: Rack[];
  onUpdate: () => void;
}

const EMPTY_DEVICE = {
  rack_id: '',
  hostname: '',
  ip_addresses: '',
  hw_type: '',
  manufacturer: '',
  model: '',
  serial_number: '',
  install_date: '',
  os_version: '',
  notes: '',
};

export default function DeviceTable({ devices, racks, onUpdate }: Props) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState<typeof EMPTY_DEVICE>(EMPTY_DEVICE);
  const [pingingId, setPingingId] = useState<number | null>(null);

  const startEdit = (device: Device) => {
    setEditingId(device.id);
    setEditForm({
      rack_id: String(device.rack_id),
      hostname: device.hostname || '',
      ip_addresses: device.ip_addresses?.join(', ') || '',
      hw_type: device.hw_type || '',
      manufacturer: device.manufacturer || '',
      model: device.model || '',
      serial_number: device.serial_number || '',
      install_date: device.install_date ? device.install_date.slice(0, 10) : '',
      os_version: device.os_version || '',
      notes: device.notes || '',
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditForm(EMPTY_DEVICE);
  };

  const saveEdit = async (id: number) => {
    await fetch(`/api/devices/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...editForm,
        rack_id: Number(editForm.rack_id),
        ip_addresses: editForm.ip_addresses.split(',').map((s) => s.trim()).filter(Boolean),
      }),
    });
    setEditingId(null);
    onUpdate();
  };

  const deleteDevice = async (id: number) => {
    if (!confirm('Delete this device?')) return;
    await fetch(`/api/devices/${id}`, { method: 'DELETE' });
    onUpdate();
  };

  const pingDevice = async (id: number) => {
    setPingingId(id);
    await fetch('/api/ping', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ device_id: id }),
    });
    setPingingId(null);
    onUpdate();
  };

  const columns = [
    'Rack', 'Hostname', 'IP Addresses', 'HW Type',
    'Manufacturer', 'Model', 'Serial #', 'Install Date',
    'OS Version', 'Status', 'Actions'
  ];

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 shadow-sm">
      <table className="min-w-full text-sm">
        <thead>
          <tr className="bg-slate-800 text-white">
            {columns.map((col) => (
              <th key={col} className="px-4 py-3 text-left font-semibold whitespace-nowrap text-xs uppercase tracking-wider">
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {devices.length === 0 && (
            <tr>
              <td colSpan={columns.length} className="text-center py-10 text-slate-400">
                No devices found. Add one above.
              </td>
            </tr>
          )}
          {devices.map((device, idx) => {
            const isEditing = editingId === device.id;
            const rowBg = idx % 2 === 0 ? 'bg-white' : 'bg-slate-50';

            return (
              <tr key={device.id} className={`${rowBg} hover:bg-blue-50 transition-colors`}>
                {isEditing ? (
                  <>
                    <td className="px-2 py-2">
                      <select
                        className="border rounded px-2 py-1 text-xs w-28"
                        value={editForm.rack_id}
                        onChange={(e) => setEditForm({ ...editForm, rack_id: e.target.value })}
                      >
                        {racks.map((r) => (
                          <option key={r.id} value={r.id}>{r.rack_id}</option>
                        ))}
                      </select>
                    </td>
                    {(['hostname', 'ip_addresses', 'hw_type', 'manufacturer', 'model', 'serial_number', 'install_date', 'os_version'] as const).map((field) => (
                      <td key={field} className="px-2 py-2">
                        <input
                          type={field === 'install_date' ? 'date' : 'text'}
                          className="border rounded px-2 py-1 text-xs w-28"
                          value={editForm[field]}
                          onChange={(e) => setEditForm({ ...editForm, [field]: e.target.value })}
                        />
                      </td>
                    ))}
                    <td className="px-2 py-2">
                      <StatusBadge status={device.last_ping_status} latency={device.last_ping_latency_ms} />
                    </td>
                    <td className="px-2 py-2">
                      <div className="flex gap-1">
                        <button onClick={() => saveEdit(device.id)} className="p-1 text-emerald-600 hover:text-emerald-800" title="Save">
                          <Check size={16} />
                        </button>
                        <button onClick={cancelEdit} className="p-1 text-slate-500 hover:text-slate-700" title="Cancel">
                          <X size={16} />
                        </button>
                      </div>
                    </td>
                  </>
                ) : (
                  <>
                    <td className="px-4 py-3 font-medium text-slate-700 whitespace-nowrap">{device.rack_label}</td>
                    <td className="px-4 py-3 font-mono text-slate-800">{device.hostname || <span className="text-slate-300">—</span>}</td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-600">
                      {device.ip_addresses?.length ? device.ip_addresses.join(', ') : <span className="text-slate-300">—</span>}
                    </td>
                    <td className="px-4 py-3 text-slate-600">{device.hw_type || <span className="text-slate-300">—</span>}</td>
                    <td className="px-4 py-3 text-slate-600">{device.manufacturer || <span className="text-slate-300">—</span>}</td>
                    <td className="px-4 py-3 text-slate-600">{device.model || <span className="text-slate-300">—</span>}</td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-600">{device.serial_number || <span className="text-slate-300">—</span>}</td>
                    <td className="px-4 py-3 text-slate-600 whitespace-nowrap">
                      {device.install_date ? new Date(device.install_date).toLocaleDateString() : <span className="text-slate-300">—</span>}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-600">{device.os_version || <span className="text-slate-300">—</span>}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={device.last_ping_status} latency={device.last_ping_latency_ms} />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        <button
                          onClick={() => pingDevice(device.id)}
                          disabled={pingingId === device.id}
                          className="p-1 text-blue-500 hover:text-blue-700 disabled:opacity-40"
                          title="Ping device"
                        >
                          <Wifi size={15} className={pingingId === device.id ? 'animate-pulse' : ''} />
                        </button>
                        <button onClick={() => startEdit(device)} className="p-1 text-slate-500 hover:text-slate-700" title="Edit">
                          <Pencil size={15} />
                        </button>
                        <button onClick={() => deleteDevice(device.id)} className="p-1 text-red-400 hover:text-red-600" title="Delete">
                          <Trash2 size={15} />
                        </button>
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
  );
}
