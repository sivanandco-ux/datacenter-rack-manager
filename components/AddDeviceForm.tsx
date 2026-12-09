'use client';

import { useState } from 'react';
import { Rack } from '@/lib/types';
import { PlusCircle, ChevronDown, ChevronUp } from 'lucide-react';

interface Props {
  racks: Rack[];
  onAdded: () => void;
}

export default function AddDeviceForm({ racks, onAdded }: Props) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    rack_id: racks[0]?.id?.toString() || '',
    hostname: '',
    ip_addresses: '',
    hw_type: '',
    manufacturer: '',
    model: '',
    serial_number: '',
    install_date: '',
    os_version: '',
    notes: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/devices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          rack_id: Number(form.rack_id),
          ip_addresses: form.ip_addresses.split(',').map((s) => s.trim()).filter(Boolean),
        }),
      });
      if (res.ok) {
        setForm({ ...form, hostname: '', ip_addresses: '', hw_type: '', manufacturer: '', model: '', serial_number: '', install_date: '', os_version: '', notes: '' });
        setOpen(false);
        onAdded();
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-6 py-4 text-left"
      >
        <span className="flex items-center gap-2 font-semibold text-slate-700">
          <PlusCircle size={18} className="text-blue-600" />
          Add New Device
        </span>
        {open ? <ChevronUp size={18} className="text-slate-400" /> : <ChevronDown size={18} className="text-slate-400" />}
      </button>

      {open && (
        <form onSubmit={handleSubmit} className="px-6 pb-6 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Rack *</label>
            <select
              required
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={form.rack_id}
              onChange={(e) => setForm({ ...form, rack_id: e.target.value })}
            >
              {racks.map((r) => (
                <option key={r.id} value={r.id}>{r.rack_id} — {r.building}</option>
              ))}
            </select>
          </div>

          {[
            { field: 'hostname', label: 'Hostname', required: false },
            { field: 'ip_addresses', label: 'IP Addresses (comma separated)', required: false },
            { field: 'hw_type', label: 'HW Type', required: false },
            { field: 'manufacturer', label: 'Manufacturer', required: false },
            { field: 'model', label: 'Model', required: false },
            { field: 'serial_number', label: 'Serial Number', required: false },
            { field: 'os_version', label: 'OS Version', required: false },
            { field: 'notes', label: 'Notes', required: false },
          ].map(({ field, label }) => (
            <div key={field}>
              <label className="block text-xs font-medium text-slate-600 mb-1">{label}</label>
              <input
                type="text"
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={form[field as keyof typeof form]}
                onChange={(e) => setForm({ ...form, [field]: e.target.value })}
              />
            </div>
          ))}

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Install Date</label>
            <input
              type="date"
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={form.install_date}
              onChange={(e) => setForm({ ...form, install_date: e.target.value })}
            />
          </div>

          <div className="col-span-full flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="px-4 py-2 text-sm text-slate-600 hover:text-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? 'Adding…' : 'Add Device'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
