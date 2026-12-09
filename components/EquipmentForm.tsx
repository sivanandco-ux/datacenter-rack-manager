'use client';

import { useState } from 'react';
import { Rack, StorageLocation, EquipmentCategory } from '@/lib/types';
import { Save, X, Plus } from 'lucide-react';

interface Props {
  racks: Rack[];
  storageLocations: StorageLocation[];
  categories: EquipmentCategory[];
  onSaved: () => void;
  onCancel: () => void;
  onCategoryAdded: (cat: EquipmentCategory) => void;
}

const EMPTY = {
  name: '',
  category_id: '',
  location_type: 'rack' as 'rack' | 'storage' | 'none',
  rack_id: '',
  storage_location_id: '',
  manufacturer: '',
  model: '',
  asset_tag: '',
  quantity: '1',
  u_position: '',
  u_height: '1',
  notes: '',
};

export default function EquipmentForm({ racks, storageLocations, categories, onSaved, onCancel, onCategoryAdded }: Props) {
  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [newCategory, setNewCategory] = useState('');
  const [addingCategory, setAddingCategory] = useState(false);
  const [categoryLoading, setCategoryLoading] = useState(false);

  const set = (field: string, value: string) => setForm(f => ({ ...f, [field]: value }));

  const handleAddCategory = async () => {
    if (!newCategory.trim()) return;
    setCategoryLoading(true);
    try {
      const res = await fetch('/api/equipment-categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newCategory.trim() }),
      });
      const cat = await res.json();
      onCategoryAdded(cat);
      setForm(f => ({ ...f, category_id: String(cat.id) }));
      setNewCategory('');
      setAddingCategory(false);
    } finally {
      setCategoryLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const payload = {
        name: form.name,
        category_id: form.category_id ? Number(form.category_id) : null,
        rack_id: form.location_type === 'rack' ? Number(form.rack_id) : null,
        storage_location_id: form.location_type === 'storage' ? Number(form.storage_location_id) : null,
        manufacturer: form.manufacturer || null,
        model: form.model || null,
        asset_tag: form.asset_tag || null,
        quantity: Number(form.quantity) || 1,
        u_position: form.u_position ? Number(form.u_position) : null,
        u_height: form.u_height ? Number(form.u_height) : 1,
        notes: form.notes || null,
      };

      const res = await fetch('/api/equipment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to save');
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
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl my-8 border-t-4 border-slate-400">
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100">
          <div>
            <h2 className="text-lg font-bold text-slate-800">Add Equipment</h2>
            <p className="text-xs text-slate-500 mt-0.5">Passive gear, tools, cables, power — anything that never connects to a network</p>
          </div>
          <button onClick={onCancel} className="p-2 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">

          {/* Name */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Item Name *</label>
            <input required type="text" placeholder="e.g. Patch Panel 24-port, Blanking Panel, Cat6A Cable 3ft"
              className="w-full border border-slate-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={form.name} onChange={e => set('name', e.target.value)} />
          </div>

          {/* Category */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-semibold text-slate-700">Category</label>
              <button type="button" onClick={() => setAddingCategory(!addingCategory)}
                className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800 font-medium">
                <Plus size={12} /> New category
              </button>
            </div>

            {addingCategory && (
              <div className="flex gap-2 mb-3">
                <input type="text" placeholder="e.g. Security Hardware, Labeling"
                  className="flex-1 border border-blue-300 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={newCategory} onChange={e => setNewCategory(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), handleAddCategory())} />
                <button type="button" onClick={handleAddCategory} disabled={categoryLoading || !newCategory.trim()}
                  className="px-4 py-2 bg-blue-600 text-white text-sm rounded-xl hover:bg-blue-700 disabled:opacity-50">
                  {categoryLoading ? '…' : 'Add'}
                </button>
                <button type="button" onClick={() => setAddingCategory(false)}
                  className="px-3 py-2 text-slate-500 hover:text-slate-700 text-sm">
                  Cancel
                </button>
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => set('category_id', '')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                  !form.category_id ? 'bg-slate-800 text-white border-slate-800' : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                }`}>
                None
              </button>
              {categories.map(cat => (
                <button key={cat.id} type="button" onClick={() => set('category_id', String(cat.id))}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                    form.category_id === String(cat.id)
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                  }`}>
                  {cat.name}
                </button>
              ))}
            </div>
          </div>

          {/* Location */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Location</label>
            <div className="flex gap-3 mb-3 flex-wrap">
              {(['rack', 'storage', 'none'] as const).map(lt => (
                <button key={lt} type="button" onClick={() => set('location_type', lt)}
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

          {/* Details */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-3">Details</label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-slate-500 mb-1">Manufacturer</label>
                <input type="text" placeholder="e.g. Panduit, APC, Belden"
                  className="w-full border border-slate-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={form.manufacturer} onChange={e => set('manufacturer', e.target.value)} />
              </div>
              <div>
                <label className="block text-xs text-slate-500 mb-1">Model / Part Number</label>
                <input type="text" placeholder="e.g. CPPL24WBLY"
                  className="w-full border border-slate-300 rounded-xl px-4 py-2.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={form.model} onChange={e => set('model', e.target.value)} />
              </div>
              <div>
                <label className="block text-xs text-slate-500 mb-1">Asset Tag / Serial</label>
                <input type="text" placeholder="e.g. ASSET-0042"
                  className="w-full border border-slate-300 rounded-xl px-4 py-2.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={form.asset_tag} onChange={e => set('asset_tag', e.target.value)} />
              </div>
              <div>
                <label className="block text-xs text-slate-500 mb-1">Quantity</label>
                <input type="number" min="1" placeholder="1"
                  className="w-full border border-slate-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={form.quantity} onChange={e => set('quantity', e.target.value)} />
              </div>
            </div>
          </div>

          {/* Rack position */}
          {form.location_type === 'rack' && (
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-3">Rack Position <span className="text-slate-400 font-normal text-xs">(optional)</span></label>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-slate-500 mb-1">U Position</label>
                  <input type="number" min="1" max="42" placeholder="e.g. 39"
                    className="w-full border border-slate-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={form.u_position} onChange={e => set('u_position', e.target.value)} />
                </div>
                <div>
                  <label className="block text-xs text-slate-500 mb-1">U Height</label>
                  <input type="number" min="1" max="4" placeholder="1"
                    className="w-full border border-slate-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={form.u_height} onChange={e => set('u_height', e.target.value)} />
                </div>
              </div>
            </div>
          )}

          {/* Notes */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Notes</label>
            <textarea rows={3} placeholder="e.g. Blue cables for node connections. Sign out tools in lab log before taking."
              className="w-full border border-slate-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              value={form.notes} onChange={e => set('notes', e.target.value)} />
          </div>

          {error && <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3">{error}</div>}

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onCancel} className="px-5 py-2.5 text-sm text-slate-600 hover:text-slate-800 font-medium">Cancel</button>
            <button type="submit" disabled={loading}
              className="flex items-center gap-2 px-6 py-2.5 bg-slate-700 text-white text-sm font-semibold rounded-xl hover:bg-slate-800 disabled:opacity-50 transition-colors">
              <Save size={15} /> {loading ? 'Saving…' : 'Save Equipment'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
