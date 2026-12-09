'use client';

import { useEffect, useState, useCallback } from 'react';
import { Device, Rack, Lab, Log, Connection } from '@/lib/types';
import DeviceTable from '@/components/DeviceTable';
import AddDeviceForm from '@/components/AddDeviceForm';
import RackManager from '@/components/RackManager';
import LabContact from '@/components/LabContact';
import EmailForm from '@/components/EmailForm';
import LogsPanel from '@/components/LogsPanel';
import ConnectionsTable from '@/components/ConnectionsTable';
import RackElevation from '@/components/RackElevation';
import { RefreshCw, Download, Wifi, Database } from 'lucide-react';

type Tab = 'devices' | 'racks' | 'connections' | 'elevation';

export default function Home() {
  const [devices, setDevices] = useState<Device[]>([]);
  const [racks, setRacks] = useState<Rack[]>([]);
  const [lab, setLab] = useState<Lab | null>(null);
  const [logs, setLogs] = useState<Log[]>([]);
  const [connections, setConnections] = useState<Connection[]>([]);
  const [loading, setLoading] = useState(true);
  const [pingingAll, setPingingAll] = useState(false);
  const [setupDone, setSetupDone] = useState(false);
  const [setupLoading, setSetupLoading] = useState(false);
  const [filterRack, setFilterRack] = useState<string>('all');
  const [activeTab, setActiveTab] = useState<Tab>('devices');

  const fetchAll = useCallback(async () => {
    const [devRes, rackRes, labRes, logRes, connRes] = await Promise.all([
      fetch('/api/devices'),
      fetch('/api/racks'),
      fetch('/api/lab'),
      fetch('/api/logs'),
      fetch('/api/connections'),
    ]);
    const [devData, rackData, labData, logData, connData] = await Promise.all([
      devRes.json(),
      rackRes.json(),
      labRes.json(),
      logRes.json(),
      connRes.json(),
    ]);
    setDevices(Array.isArray(devData) ? devData : []);
    setRacks(Array.isArray(rackData) ? rackData : []);
    setLab(labData);
    setLogs(Array.isArray(logData) ? logData : []);
    setConnections(Array.isArray(connData) ? connData : []);
    setLoading(false);
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  // Auto-ping every 30 seconds
  useEffect(() => {
    const interval = setInterval(async () => {
      if (devices.length > 0) {
        await fetch('/api/ping', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({}) });
        fetchAll();
      }
    }, 30000);
    return () => clearInterval(interval);
  }, [devices.length, fetchAll]);

  const pingAll = async () => {
    setPingingAll(true);
    await fetch('/api/ping', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({}) });
    await fetchAll();
    setPingingAll(false);
  };

  const runSetup = async () => {
    setSetupLoading(true);
    const res = await fetch('/api/setup', { method: 'POST' });
    const data = await res.json();
    if (data.success) { setSetupDone(true); await fetchAll(); }
    setSetupLoading(false);
  };

  const filteredDevices = filterRack === 'all' ? devices : devices.filter(d => d.rack_label === filterRack);

  const statusCounts = {
    up:       devices.filter(d => d.last_ping_status === 'up').length,
    degraded: devices.filter(d => d.last_ping_status === 'degraded').length,
    down:     devices.filter(d => d.last_ping_status === 'down').length,
    unknown:  devices.filter(d => d.last_ping_status === 'unknown').length,
  };

  const TABS: { id: Tab; label: string; count?: number }[] = [
    { id: 'devices',     label: 'Devices',    count: devices.length },
    { id: 'connections', label: 'Connections', count: connections.length },
    { id: 'elevation',   label: '🏗 Elevation' },
    { id: 'racks',       label: 'Racks',      count: racks.length },
  ];

  return (
    <div className="min-h-screen bg-slate-100">
      {/* Header */}
      <header className="bg-slate-900 text-white px-6 py-4 shadow-lg">
        <div className="max-w-screen-2xl mx-auto flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-xl font-bold tracking-tight flex items-center gap-2">
              <Database size={22} className="text-blue-400" />
              Data Center Rack Manager
            </h1>
            <p className="text-slate-400 text-xs mt-0.5">Network device inventory · physical &amp; logical connections · simulated ping</p>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <button onClick={pingAll} disabled={pingingAll}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors">
              <Wifi size={15} className={pingingAll ? 'animate-pulse' : ''} />
              {pingingAll ? 'Pinging…' : 'Ping All'}
            </button>
            <button onClick={() => window.open('/api/export', '_blank')}
              className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white text-sm rounded-lg hover:bg-emerald-700 transition-colors">
              <Download size={15} /> Export Excel
            </button>
            <EmailForm />
            <button onClick={runSetup} disabled={setupLoading}
              className="flex items-center gap-2 px-3 py-2 bg-slate-700 text-slate-300 text-xs rounded-lg hover:bg-slate-600 disabled:opacity-50 transition-colors"
              title="Re-run database setup to add new tables and seed data">
              {setupLoading ? 'Setting up…' : '⚙ Re-run Setup'}
            </button>
            <button onClick={fetchAll} className="p-2 text-slate-400 hover:text-white transition-colors" title="Refresh">
              <RefreshCw size={16} />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-screen-2xl mx-auto px-6 py-6 space-y-6">

        {/* Setup Banner */}
        {!setupDone && devices.length === 0 && !loading && (
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-5 flex items-center justify-between gap-4">
            <div>
              <p className="font-semibold text-blue-800">First time setup</p>
              <p className="text-sm text-blue-600 mt-0.5">Initialize the database with tables, sample devices, Astera Labs hardware, and connections.</p>
            </div>
            <button onClick={runSetup} disabled={setupLoading}
              className="px-5 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 disabled:opacity-50 flex-shrink-0">
              {setupLoading ? 'Setting up…' : 'Initialize Database'}
            </button>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Total Devices', value: devices.length,         color: 'text-slate-800' },
            { label: 'Online',        value: statusCounts.up,        color: 'text-emerald-600' },
            { label: 'Degraded',      value: statusCounts.degraded,  color: 'text-amber-600' },
            { label: 'Offline',       value: statusCounts.down,      color: 'text-red-600' },
          ].map(({ label, value, color }) => (
            <div key={label} className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
              <p className="text-xs text-slate-500 uppercase tracking-wider">{label}</p>
              <p className={`text-3xl font-bold mt-1 ${color}`}>{value}</p>
            </div>
          ))}
        </div>

        {/* Lab + Logs */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <LabContact lab={lab} onUpdate={fetchAll} />
          <div className="md:col-span-2">
            <LogsPanel logs={logs} />
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-slate-200 p-1 rounded-xl w-fit flex-wrap">
          {TABS.map(tab => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                activeTab === tab.id ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}>
              {tab.label}
              {tab.count !== undefined && (
                <span className="ml-1.5 text-xs opacity-60">({tab.count})</span>
              )}
            </button>
          ))}
        </div>

        {/* Tab content */}
        {activeTab === 'devices' && (
          <div className="space-y-4">
            <AddDeviceForm racks={racks} onAdded={fetchAll} />
            <div className="flex items-center gap-3 flex-wrap">
              <span className="text-sm text-slate-500">Filter by rack:</span>
              <div className="flex gap-2 flex-wrap">
                <button onClick={() => setFilterRack('all')}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                    filterRack === 'all' ? 'bg-slate-800 text-white' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                  }`}>
                  All ({devices.length})
                </button>
                {racks.map(r => (
                  <button key={r.id} onClick={() => setFilterRack(r.rack_id)}
                    className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                      filterRack === r.rack_id ? 'bg-blue-600 text-white' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                    }`}>
                    {r.rack_id} ({r.device_count})
                  </button>
                ))}
              </div>
            </div>
            {loading ? (
              <div className="text-center py-16 text-slate-400">Loading devices…</div>
            ) : (
              <DeviceTable devices={filteredDevices} racks={racks} onUpdate={fetchAll} />
            )}
          </div>
        )}

        {activeTab === 'connections' && (
          <ConnectionsTable connections={connections} devices={devices} onUpdate={fetchAll} />
        )}

        {activeTab === 'elevation' && (
          <RackElevation racks={racks} devices={devices} connections={connections} />
        )}

        {activeTab === 'racks' && (
          <RackManager racks={racks} onUpdate={fetchAll} />
        )}
      </main>
    </div>
  );
}
