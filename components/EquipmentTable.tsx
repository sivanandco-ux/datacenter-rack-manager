'use client';

import { useState } from 'react';
import { Equipment, EquipmentCategory, Rack, StorageLocation } from '@/lib/types';
import { Pencil, Trash2, Check, X } from 'lucide-react';

interface Props {
  equipment: Equipment[];
  categories: EquipmentCategory[];
  racks: Rack[];
  storageLocations: StorageLocation[];
  onUpdate: () => void;
}

export default function EquipmentTable({ equipment, categories, racks, storageLocations, onUpdate }: Props) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState<Record<string, string>>({});

  const startEdit = (e: Equipment) => {
    setEditingId(e.id);
    setEditForm({
      name: e.name,
      category_id: e.category_id ? String(e.category_id) : '',
      rack_id: e.rack_id ? String(e.rack_id) : '',
      storage_location_id: e.storage_location_id ? String(e.storage_location_id) : '',
      manufacturer: e.manufacturer || '',
      model: e.model || '',
      asset_tag: e.asset_tag || '',
      quantity: String(e.quantity),
      u_position: e.u_position ? String(e.u_position) : '',
      u_height: e.u_height ? String(e.u_height) : '1',
      notes: e.notes || '',
    });
  };

  const saveEdit = async (id: number) => {
    await fetch(`/api/equipment/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...editForm,
        category_id: editForm.category_id ? Number(editForm.category_id) : null,
        rack_id: editForm.rack_id ? Number(editForm.rack_id) : null,
        storage_location_id: editForm.storage_location_id ? Number(editForm.storage_location_id) : null,
        quantity: Number(editForm.quantity) || 1,
        u_position: editForm.u_position ? Number(editForm.u_position) : null,
        u_height: editForm.u_height ? Number(editForm.u_height) : 1,
      }),
    });
    setEditingId(null);
    onUpdate();
  };

  const deleteItem = async (id: number) => {
    if (!confirm('Delete this item?')) return;
    await fetch(`/api/equipment/${id}`, { method: 'DELETE' });
    onUpdate();
  };

  // Group by category
  const grouped: Record<string, Equipment[]> = {};
  equipment.forEach(e => {
    const key = e.category_name || 'Uncategorized';
    if (!grouped[key]) grouped[key] = [];
    grouped[key].push(e);
  });

  const totalItems = equipment.reduce((sum, e) => sum + e.quantity, 0);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 text-sm text-slate-500">
        <span>{equipment.length} line item{equipment.length !== 1 ? 's' : ''}</span>
        <span className="text-slate-300">·</span>
        <span>{totalItems} total units</span>
      </div>

      {Object.entries(grouped).map(([categoryName, items]) => (
        <div key={categoryName} className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
          <div className="px-5 py-3 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-700">{categoryName}</span>
            <span className="text-xs text-slate-400">{items.length} item{items.length !== 1 ? 's' : ''} · {items.reduce((s, i) => s + i.quantity, 0)} units</span>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="bg-slate-800 text-white">
                  {['Name', 'Location', 'Manufacturer', 'Model', 'Asset Tag', 'Qty', 'U-Pos', 'Notes', ''].map(h => (
                    <th key={h} className="px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wider whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {items.map((item, idx) => {
                  const isEditing = editingId === item.id;
                  const rowBg = idx % 2 === 0 ? 'bg-white' : 'bg-slate-50';
                  const location = item.rack_label
                    ? `🗄 ${item.rack_label}`
                    : item.storage_location_name
                    ? `📦 ${item.storage_location_name}`
                    : '—';

                  return (
                    <tr key={item.id} className={`${rowBg} hover:bg-blue-50 transition-colors`}>
                      {isEditing ? (
                        <>
                          <td className="px-2 py-2"><input className="border rounded px-2 py-1 text-xs w-36" value={editForm.name} onChange={e => setEditForm(f => ({ ...f, name: e.target.value }))} /></td>
                          <td className="px-2 py-2">
                            <select className="border rounded px-2 py-1 text-xs w-28" value={editForm.rack_id} onChange={e => setEditForm(f => ({ ...f, rack_id: e.target.value, storage_location_id: '' }))}>
                              <option value="">No rack</option>
                              {racks.map(r => <option key={r.id} value={r.id}>{r.rack_id}</option>)}
                            </select>
                          </td>
                          <td className="px-2 py-2"><input className="border rounded px-2 py-1 text-xs w-24" value={editForm.manufacturer} onChange={e => setEditForm(f => ({ ...f, manufacturer: e.target.value }))} /></td>
                          <td className="px-2 py-2"><input className="border rounded px-2 py-1 text-xs w-24" value={editForm.model} onChange={e => setEditForm(f => ({ ...f, model: e.target.value }))} /></td>
                          <td className="px-2 py-2"><input className="border rounded px-2 py-1 text-xs w-24 font-mono" value={editForm.asset_tag} onChange={e => setEditForm(f => ({ ...f, asset_tag: e.target.value }))} /></td>
                          <td className="px-2 py-2"><input type="number" min="1" className="border rounded px-2 py-1 text-xs w-16" value={editForm.quantity} onChange={e => setEditForm(f => ({ ...f, quantity: e.target.value }))} /></td>
                          <td className="px-2 py-2"><input type="number" min="1" max="42" className="border rounded px-2 py-1 text-xs w-14" value={editForm.u_position} onChange={e => setEditForm(f => ({ ...f, u_position: e.target.value }))} /></td>
                          <td className="px-2 py-2"><input className="border rounded px-2 py-1 text-xs w-32" value={editForm.notes} onChange={e => setEditForm(f => ({ ...f, notes: e.target.value }))} /></td>
                          <td className="px-2 py-2">
                            <div className="flex gap-1">
                              <button onClick={() => saveEdit(item.id)} className="p-1 text-emerald-600 hover:text-emerald-800"><Check size={14} /></button>
                              <button onClick={() => setEditingId(null)} className="p-1 text-slate-500 hover:text-slate-700"><X size={14} /></button>
                            </div>
                          </td>
                        </>
                      ) : (
                        <>
                          <td className="px-4 py-3 font-medium text-slate-800">{item.name}</td>
                          <td className="px-4 py-3 text-xs text-slate-500">{location}</td>
                          <td className="px-4 py-3 text-xs text-slate-600">{item.manufacturer || <span className="text-slate-300">—</span>}</td>
                          <td className="px-4 py-3 font-mono text-xs text-slate-600">{item.model || <span className="text-slate-300">—</span>}</td>
                          <td className="px-4 py-3 font-mono text-xs text-slate-500">{item.asset_tag || <span className="text-slate-300">—</span>}</td>
                          <td className="px-4 py-3">
                            <span className="inline-flex items-center justify-center w-8 h-6 bg-slate-100 text-slate-700 text-xs font-bold rounded">{item.quantity}</span>
                          </td>
                          <td className="px-4 py-3 text-xs text-slate-500">
                            {item.u_position ? `U${item.u_position}` : <span className="text-slate-300">—</span>}
                          </td>
                          <td className="px-4 py-3 text-xs text-slate-500 max-w-xs truncate">{item.notes || <span className="text-slate-300">—</span>}</td>
                          <td className="px-4 py-3">
                            <div className="flex gap-1">
                              <button onClick={() => startEdit(item)} className="p-1 text-slate-500 hover:text-slate-700"><Pencil size={13} /></button>
                              <button onClick={() => deleteItem(item.id)} className="p-1 text-red-400 hover:text-red-600"><Trash2 size={13} /></button>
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
      ))}

      {equipment.length === 0 && (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-slate-400">
          <p className="text-sm">No equipment yet.</p>
          <p className="text-xs mt-1">Use the Add Equipment button to track patch panels, cables, tools and more.</p>
        </div>
      )}
    </div>
  );
}
