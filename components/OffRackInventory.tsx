'use client';

import { useState } from 'react';
import { Device, StorageLocation } from '@/lib/types';
import { Package, Pencil, Trash2, ChevronDown, ChevronUp } from 'lucide-react';

interface Props {
  devices: Device[];
  storageLocations: StorageLocation[];
  onUpdate: () => void;
}

const statusConfig = {
  Staged:         { bg: 'bg-blue-100',   text: 'text-blue-800',   dot: 'bg-blue-500'   },
  Spare:          { bg: 'bg-amber-100',  text: 'text-amber-800',  dot: 'bg-amber-500'  },
  Decommissioned: { bg: 'bg-red-100',    text: 'text-red-700',    dot: 'bg-red-400'    },
};

export default function OffRackInventory({ devices, storageLocations, onUpdate }: Props) {
  const [openLocations, setOpenLocations] = useState<Set<string>>(new Set(['unassigned']));

  const offRack = devices.filter(d => d.device_status !== 'Active');

  const toggleLocation = (key: string) => {
    setOpenLocations(prev => {
      const next = new Set(prev);
      next.has(key) ? next.delete(key) : next.add(key);
      return next;
    });
  };

  const deleteDevice = async (id: number) => {
    if (!confirm('Delete this device?')) return;
    await fetch(`/api/devices/${id}`, { method: 'DELETE' });
    onUpdate();
  };

  // Group by storage location
  const byLocation: Record<string, Device[]> = {};
  offRack.forEach(d => {
    const key = d.storage_location_name || 'Unassigned';
    if (!byLocation[key]) byLocation[key] = [];
    byLocation[key].push(d);
  });

  if (offRack.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-slate-400">
        <Package size={32} className="mx-auto mb-2 opacity-30" />
        <p className="text-sm">No off-rack inventory yet.</p>
        <p className="text-xs mt-1">Staged, spare and decommissioned devices will appear here.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Summary badges */}
      <div className="flex gap-3 flex-wrap">
        {(['Staged', 'Spare', 'Decommissioned'] as const).map(s => {
          const count = offRack.filter(d => d.device_status === s).length;
          if (!count) return null;
          const c = statusConfig[s];
          return (
            <span key={s} className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium ${c.bg} ${c.text}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${c.dot}`} />
              {count} {s}
            </span>
          );
        })}
      </div>

      {/* Storage location groups */}
      {Object.entries(byLocation).map(([locationName, locationDevices]) => {
        const isOpen = openLocations.has(locationName);
        const storLoc = storageLocations.find(s => s.name === locationName);

        return (
          <div key={locationName} className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <button
              onClick={() => toggleLocation(locationName)}
              className="w-full flex items-center justify-between px-5 py-3.5 hover:bg-slate-50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <Package size={16} className="text-slate-400" />
                <div className="text-left">
                  <span className="font-semibold text-slate-700 text-sm">{locationName}</span>
                  {storLoc?.building && <span className="text-xs text-slate-400 ml-2">{storLoc.building}</span>}
                  {storLoc?.description && <p className="text-xs text-slate-400 mt-0.5">{storLoc.description}</p>}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400 font-medium">{locationDevices.length} device{locationDevices.length !== 1 ? 's' : ''}</span>
                {isOpen ? <ChevronUp size={15} className="text-slate-400" /> : <ChevronDown size={15} className="text-slate-400" />}
              </div>
            </button>

            {isOpen && (
              <div className="border-t border-slate-100 overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead>
                    <tr className="bg-slate-50">
                      {['Status', 'Hostname', 'HW Type', 'Manufacturer', 'Model', 'Serial #', 'Install Date', 'Notes', ''].map(h => (
                        <th key={h} className="px-4 py-2.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {locationDevices.map((d, idx) => {
                      const sc = statusConfig[d.device_status as keyof typeof statusConfig];
                      const rowBg = idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/50';
                      return (
                        <tr key={d.id} className={`${rowBg} hover:bg-blue-50 transition-colors`}>
                          <td className="px-4 py-3">
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ${sc?.bg} ${sc?.text}`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${sc?.dot}`} />
                              {d.device_status}
                            </span>
                          </td>
                          <td className="px-4 py-3 font-mono text-xs text-slate-800">{d.hostname || <span className="text-slate-300">—</span>}</td>
                          <td className="px-4 py-3 text-xs text-slate-600">{d.hw_type || <span className="text-slate-300">—</span>}</td>
                          <td className="px-4 py-3 text-xs text-slate-600">{d.manufacturer || <span className="text-slate-300">—</span>}</td>
                          <td className="px-4 py-3 text-xs text-slate-600">{d.model || <span className="text-slate-300">—</span>}</td>
                          <td className="px-4 py-3 font-mono text-xs text-slate-500">{d.serial_number || <span className="text-slate-300">—</span>}</td>
                          <td className="px-4 py-3 text-xs text-slate-500 whitespace-nowrap">
                            {d.install_date ? new Date(d.install_date).toLocaleDateString() : <span className="text-slate-300">—</span>}
                          </td>
                          <td className="px-4 py-3 text-xs text-slate-500 max-w-xs truncate">{d.notes || <span className="text-slate-300">—</span>}</td>
                          <td className="px-4 py-3">
                            <button onClick={() => deleteDevice(d.id)} className="p-1 text-red-400 hover:text-red-600">
                              <Trash2 size={13} />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
