'use client';

import { useState } from 'react';
import { Lab } from '@/lib/types';
import { Building2, Pencil, Check, X, Mail, Phone } from 'lucide-react';

interface Props {
  lab: Lab | null;
  onUpdate: () => void;
}

export default function LabContact({ lab, onUpdate }: Props) {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    name: lab?.name || '',
    contact_name: lab?.contact_name || '',
    contact_email: lab?.contact_email || '',
    contact_mobile: lab?.contact_mobile || '',
  });

  const save = async () => {
    await fetch('/api/lab', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    setEditing(false);
    onUpdate();
  };

  if (!lab) return null;

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <h2 className="font-semibold text-slate-700 flex items-center gap-2">
          <Building2 size={18} className="text-blue-600" />
          Lab Contact
        </h2>
        {!editing && (
          <button onClick={() => { setForm({ name: lab.name, contact_name: lab.contact_name || '', contact_email: lab.contact_email || '', contact_mobile: lab.contact_mobile || '' }); setEditing(true); }}
            className="flex items-center gap-1 text-xs text-slate-500 hover:text-slate-700">
            <Pencil size={12} /> Edit
          </button>
        )}
      </div>

      {editing ? (
        <div className="grid grid-cols-2 gap-3">
          {[
            { field: 'name', label: 'Lab Name' },
            { field: 'contact_name', label: 'Contact Name' },
            { field: 'contact_email', label: 'Email' },
            { field: 'contact_mobile', label: 'Mobile' },
          ].map(({ field, label }) => (
            <div key={field}>
              <label className="block text-xs font-medium text-slate-600 mb-1">{label}</label>
              <input
                type={field === 'contact_email' ? 'email' : 'text'}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={form[field as keyof typeof form]}
                onChange={(e) => setForm({ ...form, [field]: e.target.value })}
              />
            </div>
          ))}
          <div className="col-span-full flex gap-2">
            <button onClick={save} className="flex items-center gap-1 text-sm text-emerald-600 hover:text-emerald-800">
              <Check size={14} /> Save
            </button>
            <button onClick={() => setEditing(false)} className="flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700">
              <X size={14} /> Cancel
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-1">
          <p className="font-medium text-slate-800">{lab.name}</p>
          {lab.contact_name && <p className="text-sm text-slate-600">{lab.contact_name}</p>}
          {lab.contact_email && (
            <a href={`mailto:${lab.contact_email}`} className="flex items-center gap-1.5 text-sm text-blue-600 hover:underline">
              <Mail size={13} /> {lab.contact_email}
            </a>
          )}
          {lab.contact_mobile && (
            <p className="flex items-center gap-1.5 text-sm text-slate-500">
              <Phone size={13} /> {lab.contact_mobile}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
