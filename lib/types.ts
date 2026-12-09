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
}

export type PingStatus = 'up' | 'down' | 'degraded' | 'unknown';

export interface Device {
  id: number;
  rack_id: number;
  rack_label?: string;
  hostname: string | null;
  ip_addresses: string[];
  hw_type: string | null;
  manufacturer: string | null;
  model: string | null;
  serial_number: string | null;
  install_date: string | null;
  os_version: string | null;
  notes: string | null;
  last_ping_status: PingStatus;
  last_ping_latency_ms: number | null;
  last_pinged_at: string | null;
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
