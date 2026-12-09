'use client';

import { useState } from 'react';
import { Device, Rack, Connection } from '@/lib/types';
import StatusBadge from './StatusBadge';
import { X, Layers } from 'lucide-react';

interface Props {
  racks: Rack[];
  devices: Device[];
  connections: Connection[];
}

// Color per HW type
const hwColors: Record<string, { bg: string; border: string; text: string }> = {
  'Switch':              { bg: 'bg-blue-500',    border: 'border-blue-600',    text: 'text-white' },
  'Router':              { bg: 'bg-blue-700',    border: 'border-blue-800',    text: 'text-white' },
  'Firewall':            { bg: 'bg-red-500',     border: 'border-red-600',     text: 'text-white' },
  'Server':              { bg: 'bg-slate-600',   border: 'border-slate-700',   text: 'text-white' },
  'PDU':                 { bg: 'bg-slate-300',   border: 'border-slate-400',   text: 'text-slate-800' },
  'Access Point':        { bg: 'bg-green-500',   border: 'border-green-600',   text: 'text-white' },
  'PCIe Retimer':        { bg: 'bg-amber-500',   border: 'border-amber-600',   text: 'text-white' },
  'CXL Memory':          { bg: 'bg-purple-600',  border: 'border-purple-700',  text: 'text-white' },
  'Smart Cable Module':  { bg: 'bg-orange-500',  border: 'border-orange-600',  text: 'text-white' },
  'GPU Appliance':       { bg: 'bg-emerald-600', border: 'border-emerald-700', text: 'text-white' },
};

const defaultColor = { bg: 'bg-slate-400', border: 'border-slate-500', text: 'text-white' };

function getColor(hwType: string | null) {
  return hwColors[hwType || ''] || defaultColor;
}

const isAsteraLabs = (d: Device) => d.manufacturer?.toLowerCase().includes('astera');

const LEGEND = [
  { label: 'Switch / Router', color: 'bg-blue-500' },
  { label: 'Firewall',        color: 'bg-red-500' },
  { label: 'Server',          color: 'bg-slate-600' },
  { label: 'Astera PCIe',     color: 'bg-amber-500' },
  { label: 'Astera CXL',      color: 'bg-purple-600' },
  { label: 'Astera SCM',      color: 'bg-orange-500' },
  { label: 'Access Point',    color: 'bg-green-500' },
  { label: 'PDU',             color: 'bg-slate-300 border border-slate-400' },
];

interface DeviceModalProps {
  rack: Rack;
  devices: Device[];
  connections: Connection[];
  onClose: () => void;
}

function DeviceModal({ rack, devices, connections, onClose }: DeviceModalProps) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[80vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 sticky top-0 bg-white z-10">
          <div>
            <h3 className="font-bold text-slate-800 text-lg">{rack.rack_id}</h3>
            <p className="text-xs text-slate-500">{rack.building} · {rack.location}</p>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100">
            <X size={18} />
          </button>
        </div>

        <div className="p-6 space-y-3">
          {devices.length === 0 && <p className="text-slate-400 text-sm">No devices in this rack.</p>}
          {devices.sort((a, b) => (b.u_position || 0) - (a.u_position || 0)).map(d => {
            const color = getColor(d.hw_type);
            const devConns = connections.filter(c => c.from_device_id === d.id || c.to_device_id === d.id);
            return (
              <div key={d.id} className="border border-slate-200 rounded-xl p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2 flex-1 min-w-0">
                    <span className={`w-3 h-3 rounded-sm flex-shrink-0 ${color.bg}`} />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono font-semibold text-slate-800 text-sm">{d.hostname || '—'}</span>
                        {isAsteraLabs(d) && (
                          <span className="text-xs bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full font-semibold">Astera Labs</span>
                        )}
                        {d.u_position && (
                          <span className="text-xs text-slate-400">U{d.u_position}{d.u_height && d.u_height > 1 ? `–U${d.u_position + d.u_height - 1}` : ''}</span>
                        )}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">{d.manufacturer} {d.model}</div>
                      {d.ip_addresses?.length > 0 && (
                        <div className="font-mono text-xs text-slate-400 mt-0.5">{d.ip_addresses.join(', ')}</div>
                      )}
                    </div>
                  </div>
                  <StatusBadge status={d.last_ping_status} latency={d.last_ping_latency_ms} />
                </div>
                {d.notes && <p className="text-xs text-slate-500 mt-2 pl-5">{d.notes}</p>}
                {devConns.length > 0 && (
                  <div className="mt-3 pl-5 space-y-1">
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Connections</p>
                    {devConns.map(c => (
                      <div key={c.id} className="flex items-center gap-2 text-xs text-slate-600">
                        <span className={`px-1.5 py-0.5 rounded text-xs font-medium ${c.connection_type === 'Physical' ? 'bg-emerald-100 text-emerald-700' : 'bg-violet-100 text-violet-700'}`}>
                          {c.connection_type}
                        </span>
                        <span className="font-medium">{c.protocol}</span>
                        <span className="text-slate-400">
                          {c.from_device_id === d.id
                            ? `→ ${c.to_hostname}`
                            : `← ${c.from_hostname}`}
                        </span>
                        {c.notes && <span className="text-slate-400 truncate max-w-32">{c.notes}</span>}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function RackElevation({ racks, devices, connections }: Props) {
  const [hoveredRack, setHoveredRack] = useState<number | null>(null);
  const [modalRack, setModalRack] = useState<Rack | null>(null);

  const TOTAL_U = 42;
  const U_HEIGHT_PX = 18;

  return (
    <div className="space-y-6">
      {/* Legend */}
      <div className="flex flex-wrap gap-3 items-center bg-white border border-slate-200 rounded-xl px-4 py-3">
        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider mr-1">Legend</span>
        {LEGEND.map(l => (
          <div key={l.label} className="flex items-center gap-1.5">
            <span className={`w-3 h-3 rounded-sm ${l.color}`} />
            <span className="text-xs text-slate-600">{l.label}</span>
          </div>
        ))}
      </div>

      {/* All racks side by side */}
      <div className="flex gap-6 overflow-x-auto pb-4 items-start">
        {racks.map(rack => {
          const rackDevices = devices.filter(d => d.rack_id === rack.id);
          const isHovered = hoveredRack === rack.id;

          return (
            <div
              key={rack.id}
              className="flex-shrink-0 transition-all duration-300"
              style={{ width: isHovered ? 220 : 160 }}
              onMouseEnter={() => setHoveredRack(rack.id)}
              onMouseLeave={() => setHoveredRack(null)}
            >
              {/* Rack label */}
              <div className="text-center mb-2">
                <span className="text-xs font-bold uppercase tracking-widest text-blue-600">{rack.rack_id}</span>
                {isHovered && (
                  <div className="text-xs text-slate-500 mt-0.5">{rack.building}</div>
                )}
              </div>

              {/* Rack chassis */}
              <div
                className={`relative border-2 rounded-lg overflow-hidden transition-all duration-300 cursor-pointer ${
                  isHovered ? 'border-blue-400 shadow-xl shadow-blue-100' : 'border-slate-400 shadow-md'
                }`}
                style={{
                  height: TOTAL_U * U_HEIGHT_PX + 24,
                  background: isHovered ? '#f8faff' : '#f1f5f9',
                }}
              >
                {/* U-slot ruler */}
                <div className="absolute left-0 top-3 bottom-3 w-5 border-r border-slate-300 bg-slate-200 flex flex-col justify-between py-1">
                  {[42, 36, 28, 20, 12, 4, 1].map(u => (
                    <span key={u} className="text-slate-400 leading-none" style={{ fontSize: 7, paddingLeft: 2 }}>{u}</span>
                  ))}
                </div>

                {/* Device blocks */}
                <div className="absolute left-5 right-0 top-3 bottom-3">
                  {rackDevices
                    .filter(d => d.u_position !== null)
                    .map(d => {
                      const topOffset = ((TOTAL_U - (d.u_position || 1) - (d.u_height || 1) + 1)) * U_HEIGHT_PX;
                      const height = (d.u_height || 1) * U_HEIGHT_PX - 2;
                      const color = getColor(d.hw_type);
                      const astera = isAsteraLabs(d);

                      return (
                        <div
                          key={d.id}
                          className={`absolute left-1 right-1 rounded flex items-center px-1.5 border ${color.bg} ${color.border} ${color.text} transition-all duration-200 ${isHovered ? 'shadow-sm' : ''}`}
                          style={{ top: topOffset, height, overflow: 'hidden' }}
                          title={`${d.hostname} · ${d.manufacturer} ${d.model}`}
                        >
                          <div className="flex items-center gap-1 w-full min-w-0">
                            {astera && (
                              <span className="flex-shrink-0 w-1.5 h-1.5 rounded-full bg-white opacity-90" title="Astera Labs" />
                            )}
                            <span className="truncate font-mono leading-none" style={{ fontSize: isHovered ? 9 : 8 }}>
                              {isHovered ? d.hostname : (d.hostname?.split('-').slice(0, 2).join('-') || '?')}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                </div>

                {/* Hover overlay — View Devices button */}
                {isHovered && (
                  <div className="absolute inset-0 flex items-end justify-center pb-2 pointer-events-none">
                    <button
                      className="pointer-events-auto flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 text-white text-xs font-semibold rounded-lg shadow-lg hover:bg-blue-700 transition-colors"
                      onClick={() => setModalRack(rack)}
                    >
                      <Layers size={12} /> View Devices
                    </button>
                  </div>
                )}
              </div>

              {/* Device count */}
              <div className="text-center mt-2">
                <span className="text-xs text-slate-500">
                  {rackDevices.length} device{rackDevices.length !== 1 ? 's' : ''}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Unpositioned devices notice */}
      {devices.some(d => !d.u_position) && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-sm text-amber-700">
          <strong>Note:</strong> {devices.filter(d => !d.u_position).length} device{devices.filter(d => !d.u_position).length !== 1 ? 's' : ''} have no U-position set and are not shown in the elevation view. Set a U-position when editing a device.
        </div>
      )}

      {/* Device detail modal */}
      {modalRack && (
        <DeviceModal
          rack={modalRack}
          devices={devices.filter(d => d.rack_id === modalRack.id)}
          connections={connections}
          onClose={() => setModalRack(null)}
        />
      )}
    </div>
  );
}
