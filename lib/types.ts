export interface Lab {
  id: number;
  name: string;
  contact_name: string | null;
  contact_email: string | null;
  contact_mobile: string | null;
  created_at: string;
  updated_at: string;
}

export interface Rack {
  id: number;
  rack_id: string;
  building: string | null;
  location: string | null;
  contact_name: string | null;
  contact_email: string | null;
  contact_mobile: string | null;
  created_at: string;
  updated_at: string;
  device_count?: number;
  total_u?: number;
}

export interface StorageLocation {
  id: number;
  name: string;
  building: string | null;
  description: string | null;
  created_at: string;
  updated_at: string;
  device_count?: number;
}

export interface EquipmentCategory {
  id: number;
  name: string;
  created_at: string;
}

export interface Equipment {
  id: number;
  name: string;
  category_id: number | null;
  category_name?: string | null;
  rack_id: number | null;
  rack_label?: string | null;
  storage_location_id: number | null;
  storage_location_name?: string | null;
  manufacturer: string | null;
  model: string | null;
  asset_tag: string | null;
  quantity: number;
  u_position: number | null;
  u_height: number | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export type DeviceStatus = 'Active' | 'Staged' | 'Spare' | 'Decommissioned';
export type PingStatus = 'up' | 'down' | 'degraded' | 'unknown';

export interface Device {
  id: number;
  rack_id: number | null;
  rack_label?: string | null;
  storage_location_id: number | null;
  storage_location_name?: string | null;
  device_status: DeviceStatus;
  hostname: string | null;
  ip_addresses: string[];
  hw_type: string | null;
  manufacturer: string | null;
  model: string | null;
  serial_number: string | null;
  install_date: string | null;
  os_version: string | null;
  notes: string | null;
  u_position: number | null;
  u_height: number | null;
  last_ping_status: PingStatus;
  last_ping_latency_ms: number | null;
  last_pinged_at: string | null;
  created_at: string;
  updated_at: string;
}

export type ConnectionType = 'Physical' | 'Logical';
export type ConnectionProtocol = 'Ethernet' | 'PCIe' | 'CXL' | 'Fiber' | 'Power' | 'InfiniBand' | 'USB' | 'Other';

export interface Connection {
  id: number;
  from_device_id: number;
  to_device_id: number;
  from_hostname?: string | null;
  to_hostname?: string | null;
  from_rack?: string | null;
  to_rack?: string | null;
  connection_type: ConnectionType;
  protocol: ConnectionProtocol;
  port_from: string | null;
  port_to: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface Log {
  id: number;
  event_type: string;
  entity_type: string | null;
  entity_id: number | null;
  message: string | null;
  error_detail: string | null;
  metadata: Record<string, unknown> | null;
  created_at: string;
}
