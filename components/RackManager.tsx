'use client';

import { useState } from 'react';
import { Rack } from '@/lib/types';
import { Server, Pencil, Trash2, PlusCircle, Check, X, Mail, Phone } from 'lucide-react';

interface Props {
  racks: Rack[];
  onUpdate: () => void;
}

const EMPTY_RACK = {
  rack_id: '',
  building: '',
  location: '',
  contact_name: '',
  contact_email: '',
  contact_mobile: '',
};

export default function RackManager({ racks, onUpdate }: Props) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState(EMPTY_RACK);
  const [adding, setAdding] = useState(false);
  const [addForm, setAddForm] = useState(EMPTY_RACK);

  const startEdit = (rack: Rack) => {
    setEditingId(rack.id);
    setEditForm({
      rack_id: rack.rack_id,
      building: rack.building || '',
      location: rack.location || '',
      contact_name: rack.contact_name || '',
      contact_email: rack.contact_email || '',
      contact_mobile: rack.contact_mobile || '',
    });
  };

  const saveEdit = async (id: number) => {
    await fetch(`/api/racks/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editForm),
    });
    setEditingId(null);
    onUpdate();
  };

  const deleteRack = async (id: number) => {
    if (!confirm('Delete this rack and all its devices?')) return;
    await fetch(`/api/racks/${id}`, { method: 'DELETE' });
    onUpdate();
  };

  const addRack = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch('/api/racks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(addForm),
    });
    setAddForm(EMPTY_RACK);
    setAdding(false);
    onUpdate();
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-700 flex items-center gap-2">
          <Server size={18} className="text-blue-600" />
          Racks
        </h2>
        <button
          onClick={() => setAdding(!adding)}
          className="flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-800 font-medium"
        >
          <PlusCircle size={16} /> Add Rack
        </button>
      </div>

      {adding && (
        <form onSubmit={addRack} className="bg-blue-50 border border-blue-200 rounded-xl p-4 grid grid-cols-2 md:grid-cols-3 gap-3">
          {Object.keys(EMPTY_RACK).map((field) => (
            <div key={field}>
              <label className="block text-xs font-medium text-slate-600 mb-1 capitalize">
                {field.replace('_', ' ')}
                {field === 'rack_id' ? ' *' : ''}
              </label>
              <input
                type={field.includes('email') ? 'email' : 'text'}
                required={field === 'rack_id'}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                value={addForm[field as keyof typeof addForm]}
                onChange={(e) => setAddForm({ ...addForm, [field]: e.target.value })}
              />
            </div>
          ))}
          <div className="col-span-full flex justify-end gap-3">
            <button type="button" onClick={() => setAdding(false)} className="text-sm text-slate-500 hover:text-slate-700">Cancel</button>
            <button type="submit" className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700">Add Rack</button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {racks.map((rack) => (
          <div key={rack.id} className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow">
            {editingId === rack.id ? (
              <div className="space-y-2">
                {Object.keys(EMPTY_RACK).map((field) => (
                  <div key={field}>
                    <label className="block text-xs text-slate-500 mb-0.5 capitalize">{field.replace('_', ' ')}</label>
                    <input
                      type={field.includes('email') ? 'email' : 'text'}
                      className="w-full border border-slate-300 rounded px-2 py-1 text-sm"
                      value={editForm[field as keyof typeof editForm]}
                      onChange={(e) => setEditForm({ ...editForm, [field]: e.target.value })}
                    />
                  </div>
                ))}
                <div className="flex gap-2 pt-1">
                  <button onClick={() => saveEdit(rack.id)} className="flex items-center gap-1 text-sm text-emerald-600 hover:text-emerald-800">
                    <Check size={14} /> Save
                  </button>
                  <button onClick={() => setEditingId(null)} className="flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700">
                    <X size={14} /> Cancel
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-widest text-blue-600">{rack.rack_id}</span>
                    <h3 className="font-semibold text-slate-800 mt-0.5">{rack.building || 'No building'}</h3>
                    <p className="text-xs text-slate-500">{rack.location || 'No location'}</p>
                  </div>
                  <span className="bg-slate-100 text-slate-600 text-xs px-2 py-1 rounded-full font-medium">
                    {rack.device_count} device{rack.device_count !== 1 ? 's' : ''}
                  </span>
                </div>

                {rack.contact_name && (
                  <div className="border-t border-slate-100 pt-3 space-y-1">
                    <p className="text-xs font-medium text-slate-700">{rack.contact_name}</p>
                    {rack.contact_email && (
                      <a href={`mailto:${rack.contact_email}`} className="flex items-center gap-1 text-xs text-blue-600 hover:underline">
                        <Mail size={11} /> {rack.contact_email}
                      </a>
                    )}
                    {rack.contact_mobile && (
                      <p className="flex items-center gap-1 text-xs text-slate-500">
                        <Phone size={11} /> {rack.contact_mobile}
                      </p>
                    )}
                  </div>
                )}

                <div className="flex gap-2 mt-3 pt-3 border-t border-slate-100">
                  <button onClick={() => startEdit(rack)} className="flex items-center gap-1 text-xs text-slate-500 hover:text-slate-700">
                    <Pencil size={12} /> Edit
                  </button>
                  <button onClick={() => deleteRack(rack.id)} className="flex items-center gap-1 text-xs text-red-400 hover:text-red-600">
                    <Trash2 size={12} /> Delete
                  </button>
                </div>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
