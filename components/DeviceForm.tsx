'use client';

import { useState } from 'react';
import { Rack, StorageLocation, DeviceStatus } from '@/lib/types';
import { Save, X } from 'lucide-react';

interface Props {
  racks: Rack[];
  storageLocations: StorageLocation[];
  onSaved: () => void;
  onCancel: () => void;
}

const DEVICE_STATUSES: DeviceStatus[] = ['Active', 'Staged', 'Spare', 'Decommissioned'];
const HW_TYPES = ['Server', 'Switch', 'Router', 'Firewall', 'Access Point', 'PDU', 'PCIe Retimer', 'CXL Memory', 'Smart Cable Module', 'GPU Appliance', 'Storage Array', 'KVM', 'Other'];

const statusColors: Record<DeviceStatus, string> = {
  Active:          'border-emerald-400 bg-emerald-50',
  Staged:          'border-blue-400 bg-blue-50',
  Spare:           'border-amber-400 bg-amber-50',
  Decommissioned:  'border-red-300 bg-red-50',
};

const EMPTY = {
  device_status: 'Active' as DeviceStatus,
  location_type: 'rack' as 'rack' | 'storage' | 'none',
  rack_id: '',
  storage_location_id: '',
  hostname: '',
  ip_addresses: '',
  hw_type: '',
  manufacturer: '',
  model: '',
  serial_number: '',
  install_date: '',
  os_version: '',
  u_position: '',
  u_height: '1',
  notes: '',
};

export default function DeviceForm({ racks, storageLocations, onSaved, onCancel }: Props) {
  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const set = (field: string, value: string) => setForm(f => ({ ...f, [field]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const payload = {
        device_status: form.device_status,
        rack_id: form.location_type === 'rack' ? Number(form.rack_id) : null,
        storage_location_id: form.location_type === 'storage' ? Number(form.storage_location_id) : null,
        hostname: form.hostname || null,
        ip_addresses: form.ip_addresses.split(',').map(s => s.trim()).filter(Boolean),
        hw_type: form.hw_type || null,
        manufacturer: form.manufacturer || null,
        model: form.model || null,
        serial_number: form.serial_number || null,
        install_date: form.install_date || null,
        os_version: form.os_version || null,
        u_position: form.u_position ? Number(form.u_position) : null,
        u_height: form.u_height ? Number(form.u_height) : 1,
        notes: form.notes || null,
      };

      const res = await fetch('/api/devices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to save device');
      }

      onSaved();
    } catch (err) {
      setError(String(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-start justify-center z-50 p-4 overflow-y-auto">
      <div className={`bg-white rounded-2xl shadow-2xl w-full max-w-2xl my-8 border-t-4 ${statusColors[form.device_status]}`}>
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100">
          <div>
            <h2 className="text-lg font-bold text-slate-800">Add Device</h2>
            <p className="text-xs text-slate-500 mt-0.5">Fill in what you know — every field except Status is optional</p>
          </div>
          <button onClick={onCancel} className="p-2 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">

          {/* Status — big buttons */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Device Status</label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              {DEVICE_STATUSES.map(s => (
                <button key={s} type="button"
                  onClick={() => set('device_status', s)}
                  className={`py-2.5 px-3 rounded-xl border-2 text-sm font-semibold transition-all ${
                    form.device_status === s
                      ? s === 'Active'         ? 'border-emerald-500 bg-emerald-500 text-white'
                      : s === 'Staged'         ? 'border-blue-500 bg-blue-500 text-white'
                      : s === 'Spare'          ? 'border-amber-500 bg-amber-500 text-white'
                      : 'border-red-400 bg-red-400 text-white'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                  }`}>
                  {s === 'Active' ? '🟢' : s === 'Staged' ? '🔵' : s === 'Spare' ? '🟡' : '🔴'} {s}
                </button>
              ))}
            </div>
          </div>

          {/* Location */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Location</label>
            <div className="flex gap-3 mb-3">
              {(['rack', 'storage', 'none'] as const).map(lt => (
                <button key={lt} type="button"
                  onClick={() => set('location_type', lt)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium border transition-all ${
                    form.location_type === lt
                      ? 'bg-slate-800 text-white border-slate-800'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                  }`}>
                  {lt === 'rack' ? '🗄 In a Rack' : lt === 'storage' ? '📦 Storage' : '❓ Unknown'}
                </button>
              ))}
            </div>

            {form.location_type === 'rack' && (
              <select required className="w-full border border-slate-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={form.rack_id} onChange={e => set('rack_id', e.target.value)}>
                <option value="">Select rack…</option>
                {racks.map(r => <option key={r.id} value={r.id}>{r.rack_id} — {r.building}</option>)}
              </select>
            )}

            {form.location_type === 'storage' && (
              <select required className="w-full border border-slate-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={form.storage_location_id} onChange={e => set('storage_location_id', e.target.value)}>
                <option value="">Select storage location…</option>
                {storageLocations.map(s => <option key={s.id} value={s.id}>{s.name} — {s.building}</option>)}
              </select>
            )}
          </div>

          {/* Identity */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-3">Identity</label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-slate-500 mb-1">Hostname</label>
                <input type="text" placeholder="e.g. core-sw-01"
                  className="w-full border border-slate-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={form.hostname} onChange={e => set('hostname', e.target.value)} />
              </div>
              <div>
                <label className="block text-xs text-slate-500 mb-1">IP Addresses <span className="text-slate-400">(comma separated)</span></label>
                <input type="text" placeholder="e.g. 10.0.1.1, 10.0.1.2"
                  className="w-full border border-slate-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={form.ip_addresses} onChange={e => set('ip_addresses', e.target.value)} />
              </div>
            </div>
          </div>

          {/* Hardware */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-3">Hardware</label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-slate-500 mb-1">HW Type</label>
                <select className="w-full border border-slate-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={form.hw_type} onChange={e => set('hw_type', e.target.value)}>
                  <option value="">Select type…</option>
                  {HW_TYPES.map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-500 mb-1">Manufacturer</label>
                <input type="text" placeholder="e.g. Cisco, Dell, Astera Labs"
                  className="w-full border border-slate-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={form.manufacturer} onChange={e => set('manufacturer', e.target.value)} />
              </div>
              <div>
                <label className="block text-xs text-slate-500 mb-1">Model</label>
                <input type="text" placeholder="e.g. Catalyst 9300"
                  className="w-full border border-slate-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={form.model} onChange={e => set('model', e.target.value)} />
              </div>
              <div>
                <label className="block text-xs text-slate-500 mb-1">Serial Number</label>
                <input type="text" placeholder="e.g. FDO2301X0A1"
                  className="w-full border border-slate-300 rounded-xl px-4 py-2.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={form.serial_number} onChange={e => set('serial_number', e.target.value)} />
              </div>
              <div>
                <label className="block text-xs text-slate-500 mb-1">Install Date</label>
                <input type="date"
                  className="w-full border border-slate-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={form.install_date} onChange={e => set('install_date', e.target.value)} />
              </div>
              <div>
                <label className="block text-xs text-slate-500 mb-1">OS / Firmware Version</label>
                <input type="text" placeholder="e.g. IOS XE 17.9"
                  className="w-full border border-slate-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={form.os_version} onChange={e => set('os_version', e.target.value)} />
              </div>
            </div>
          </div>

          {/* Rack position — only shown when in a rack */}
          {form.location_type === 'rack' && (
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-3">Rack Position</label>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-slate-500 mb-1">U Position <span className="text-slate-400">(starting slot from bottom)</span></label>
                  <input type="number" min="1" max="42" placeholder="e.g. 36"
                    className="w-full border border-slate-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={form.u_position} onChange={e => set('u_position', e.target.value)} />
                </div>
                <div>
                  <label className="block text-xs text-slate-500 mb-1">U Height <span className="text-slate-400">(rack units occupied)</span></label>
                  <input type="number" min="1" max="10" placeholder="1"
                    className="w-full border border-slate-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={form.u_height} onChange={e => set('u_height', e.target.value)} />
                </div>
              </div>
            </div>
          )}

          {/* Notes */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Notes <span className="text-slate-400 font-normal text-xs">— anything else worth tracking</span></label>
            <textarea rows={3} placeholder="e.g. Contains 2x NVIDIA A100. Needs PSU replacement. Config backup on USB drive in Storage Room A."
              className="w-full border border-slate-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              value={form.notes} onChange={e => set('notes', e.target.value)} />
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3">{error}</div>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onCancel} className="px-5 py-2.5 text-sm text-slate-600 hover:text-slate-800 font-medium">
              Cancel
            </button>
            <button type="submit" disabled={loading}
              className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white text-sm font-semibold rounded-xl hover:bg-blue-700 disabled:opacity-50 transition-colors">
              <Save size={15} /> {loading ? 'Saving…' : 'Save Device'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
