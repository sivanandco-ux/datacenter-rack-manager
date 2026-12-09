import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';

export async function POST() {
  try {
    // Core tables
    await sql`
      CREATE TABLE IF NOT EXISTS lab (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL DEFAULT 'My Data Center Lab',
        contact_name TEXT,
        contact_email TEXT,
        contact_mobile TEXT,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      )
    `;

    await sql`
      INSERT INTO lab (name)
      SELECT 'My Data Center Lab'
      WHERE NOT EXISTS (SELECT 1 FROM lab)
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS racks (
        id SERIAL PRIMARY KEY,
        rack_id TEXT NOT NULL UNIQUE,
        building TEXT,
        location TEXT,
        total_u INTEGER DEFAULT 42,
        contact_name TEXT,
        contact_email TEXT,
        contact_mobile TEXT,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      )
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS equipment_categories (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL UNIQUE,
        created_at TIMESTAMPTZ DEFAULT NOW()
      )
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS equipment (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        category_id INTEGER REFERENCES equipment_categories(id) ON DELETE SET NULL,
        rack_id INTEGER REFERENCES racks(id) ON DELETE SET NULL,
        storage_location_id INTEGER REFERENCES storage_locations(id) ON DELETE SET NULL,
        manufacturer TEXT,
        model TEXT,
        asset_tag TEXT,
        quantity INTEGER NOT NULL DEFAULT 1,
        u_position INTEGER,
        u_height INTEGER DEFAULT 1,
        notes TEXT,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      )
    `;

    // Seed default equipment categories
    await sql`
      INSERT INTO equipment_categories (name)
      VALUES
        ('Passive Networking'),
        ('Power'),
        ('Cooling'),
        ('Cable Management'),
        ('Tools'),
        ('Consumables'),
        ('Other')
      ON CONFLICT (name) DO NOTHING
    `;

    // Seed sample equipment
    await sql`
      INSERT INTO equipment (name, category_id, rack_id, manufacturer, model, quantity, u_position, u_height, notes)
      SELECT 'Patch Panel 24-port', ec.id, r.id, 'Panduit', 'CPPL24WBLY', 2, 39, 1, 'Cat6A patch panel'
      FROM equipment_categories ec, racks r
      WHERE ec.name = 'Passive Networking' AND r.rack_id = 'RACK-A1'
      ON CONFLICT DO NOTHING
    `;
    await sql`
      INSERT INTO equipment (name, category_id, rack_id, manufacturer, model, quantity, u_position, u_height, notes)
      SELECT 'Blanking Panel 1U', ec.id, r.id, 'APC', 'AR8135BLK', 10, NULL, 1, '10 units for empty U-slots'
      FROM equipment_categories ec, racks r
      WHERE ec.name = 'Passive Networking' AND r.rack_id = 'RACK-A1'
      ON CONFLICT DO NOTHING
    `;
    await sql`
      INSERT INTO equipment (name, category_id, storage_location_id, manufacturer, quantity, notes)
      SELECT 'Cat6A Patch Cable 3ft', ec.id, s.id, 'Belden', 50, 'Blue — standard node cables'
      FROM equipment_categories ec, storage_locations s
      WHERE ec.name = 'Cable Management' AND s.name = 'Storage Room A'
      ON CONFLICT DO NOTHING
    `;
    await sql`
      INSERT INTO equipment (name, category_id, storage_location_id, manufacturer, model, quantity, notes)
      SELECT 'Rack Crimping Tool', ec.id, s.id, 'Klein Tools', 'VDV226-110', 1, 'Shared tool — sign out in lab log'
      FROM equipment_categories ec, storage_locations s
      WHERE ec.name = 'Tools' AND s.name = 'Storage Room A'
      ON CONFLICT DO NOTHING
    `;
    await sql`
      INSERT INTO equipment (name, category_id, rack_id, manufacturer, model, quantity, u_position, u_height, notes)
      SELECT 'Horizontal Cable Manager 1U', ec.id, r.id, 'Panduit', 'WMPHE', 3, 41, 1, 'Between switch and patch panel'
      FROM equipment_categories ec, racks r
      WHERE ec.name = 'Cable Management' AND r.rack_id = 'RACK-B2'
      ON CONFLICT DO NOTHING
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS storage_locations (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL UNIQUE,
        building TEXT,
        description TEXT,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      )
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS devices (
        id SERIAL PRIMARY KEY,
        rack_id INTEGER REFERENCES racks(id) ON DELETE CASCADE,
        storage_location_id INTEGER REFERENCES storage_locations(id) ON DELETE SET NULL,
        device_status TEXT NOT NULL DEFAULT 'Active',
        hostname TEXT,
        ip_addresses TEXT[],
        hw_type TEXT,
        manufacturer TEXT,
        model TEXT,
        serial_number TEXT,
        install_date DATE,
        os_version TEXT,
        notes TEXT,
        u_position INTEGER,
        u_height INTEGER DEFAULT 1,
        last_ping_status TEXT DEFAULT 'unknown',
        last_ping_latency_ms INTEGER,
        last_pinged_at TIMESTAMPTZ,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      )
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS connections (
        id SERIAL PRIMARY KEY,
        from_device_id INTEGER REFERENCES devices(id) ON DELETE CASCADE,
        to_device_id   INTEGER REFERENCES devices(id) ON DELETE CASCADE,
        connection_type TEXT NOT NULL DEFAULT 'Physical',
        protocol TEXT NOT NULL DEFAULT 'Ethernet',
        port_from TEXT,
        port_to TEXT,
        notes TEXT,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      )
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS logs (
        id SERIAL PRIMARY KEY,
        event_type TEXT NOT NULL,
        entity_type TEXT,
        entity_id INTEGER,
        message TEXT,
        error_detail TEXT,
        metadata JSONB,
        created_at TIMESTAMPTZ DEFAULT NOW()
      )
    `;

    // Add new columns if upgrading from older schema
    await sql`ALTER TABLE devices ADD COLUMN IF NOT EXISTS u_position INTEGER`;
    await sql`ALTER TABLE devices ADD COLUMN IF NOT EXISTS u_height INTEGER DEFAULT 1`;
    await sql`ALTER TABLE racks ADD COLUMN IF NOT EXISTS total_u INTEGER DEFAULT 42`;
    await sql`ALTER TABLE devices ADD COLUMN IF NOT EXISTS device_status TEXT NOT NULL DEFAULT 'Active'`;
    await sql`ALTER TABLE devices ADD COLUMN IF NOT EXISTS storage_location_id INTEGER REFERENCES storage_locations(id) ON DELETE SET NULL`;

    // Seed storage locations
    await sql`
      INSERT INTO storage_locations (name, building, description)
      VALUES
        ('Storage Room A', 'Building A', 'Shelving units A1–A8, spare and staging hardware'),
        ('Storage Room B', 'Building B', 'Cold storage, decommissioned hardware awaiting disposal'),
        ('Staging Area C3', 'Building C', 'Pre-rack staging area next to RACK-C3')
      ON CONFLICT (name) DO NOTHING
    `;

    // Seed racks
    await sql`
      INSERT INTO racks (rack_id, building, location, total_u, contact_name, contact_email, contact_mobile)
      VALUES
        ('RACK-A1', 'Building A', 'Row 1, Col 1', 42, 'Alice Chen',   'alice@example.com', '555-0101'),
        ('RACK-B2', 'Building B', 'Row 2, Col 3', 42, 'Bob Martinez', 'bob@example.com',   '555-0202'),
        ('RACK-C3', 'Building C', 'Row 3, Col 2', 42, 'Carol Singh',  'carol@example.com', '555-0303')
      ON CONFLICT (rack_id) DO NOTHING
    `;

    // ── RACK-A1 devices ──────────────────────────────────────────────
    await sql`
      INSERT INTO devices (rack_id, hostname, ip_addresses, hw_type, manufacturer, model, serial_number, install_date, os_version, notes, u_position, u_height)
      SELECT r.id, 'core-sw-01', ARRAY['10.0.1.1','10.0.1.2'], 'Switch', 'Cisco', 'Catalyst 9300', 'FDO2301X0A1', '2023-03-15', 'IOS XE 17.9', 'Core switch', 42, 1
      FROM racks r WHERE r.rack_id = 'RACK-A1'
      ON CONFLICT DO NOTHING
    `;
    await sql`
      INSERT INTO devices (rack_id, hostname, ip_addresses, hw_type, manufacturer, model, serial_number, install_date, os_version, notes, u_position, u_height)
      SELECT r.id, 'fw-edge-01', ARRAY['10.0.1.10'], 'Firewall', 'Palo Alto', 'PA-3220', 'PAL3220X9922', '2023-04-01', 'PAN-OS 10.2', 'Edge firewall', 40, 2
      FROM racks r WHERE r.rack_id = 'RACK-A1'
      ON CONFLICT DO NOTHING
    `;
    await sql`
      INSERT INTO devices (rack_id, hostname, ip_addresses, hw_type, manufacturer, model, serial_number, install_date, os_version, notes, u_position, u_height)
      SELECT r.id, 'srv-app-01', ARRAY['10.0.1.20'], 'Server', 'Dell', 'PowerEdge R750', 'DELLR750X8871', '2023-05-10', 'Ubuntu 22.04', '2x NVIDIA A100 80GB via PCIe', 36, 2
      FROM racks r WHERE r.rack_id = 'RACK-A1'
      ON CONFLICT DO NOTHING
    `;
    await sql`
      INSERT INTO devices (rack_id, hostname, ip_addresses, hw_type, manufacturer, model, serial_number, install_date, os_version, notes, u_position, u_height)
      SELECT r.id, 'astera-aries-01', ARRAY['10.0.1.21'], 'PCIe Retimer', 'Astera Labs', 'Aries AIC Gen5', 'ASTARIES5X0011', '2024-02-01', 'FW 3.1', 'PCIe Gen5 retimer — connects to srv-app-01', 35, 1
      FROM racks r WHERE r.rack_id = 'RACK-A1'
      ON CONFLICT DO NOTHING
    `;
    await sql`
      INSERT INTO devices (rack_id, hostname, ip_addresses, hw_type, manufacturer, model, serial_number, install_date, os_version, notes, u_position, u_height)
      SELECT r.id, 'astera-leo-01', ARRAY['10.0.1.22'], 'CXL Memory', 'Astera Labs', 'Leo CXL 2.0 MXC', 'ASTLEO2X0022', '2024-02-01', 'FW 2.4', 'CXL 2.0 memory expander — connects to srv-app-01', 34, 1
      FROM racks r WHERE r.rack_id = 'RACK-A1'
      ON CONFLICT DO NOTHING
    `;
    await sql`
      INSERT INTO devices (rack_id, hostname, ip_addresses, hw_type, manufacturer, model, serial_number, install_date, os_version, notes, u_position, u_height)
      SELECT r.id, 'pdu-a1-01', ARRAY[]::TEXT[], 'PDU', 'APC', 'AP8841', 'APCPDU8841X001', '2023-01-10', NULL, 'Rack PDU 42U', 1, 1
      FROM racks r WHERE r.rack_id = 'RACK-A1'
      ON CONFLICT DO NOTHING
    `;

    await sql`
      INSERT INTO devices (rack_id, hostname, ip_addresses, hw_type, manufacturer, model, serial_number, install_date, os_version, notes, u_position, u_height)
      SELECT r.id, 'dist-sw-02', ARRAY['10.0.2.1'], 'Switch', 'Juniper', 'EX4300', 'JNP4300Z1122', '2022-11-20', 'Junos 21.4', 'Distribution switch', 42, 1
      FROM racks r WHERE r.rack_id = 'RACK-B2'
      ON CONFLICT DO NOTHING
    `;
    await sql`
      INSERT INTO devices (rack_id, hostname, ip_addresses, hw_type, manufacturer, model, serial_number, install_date, os_version, notes, u_position, u_height)
      SELECT r.id, 'srv-db-01', ARRAY['10.0.2.10','10.0.2.11'], 'Server', 'HPE', 'ProLiant DL380', 'HPE380G10X5523', '2022-12-01', 'RHEL 8.6', 'Database server', 38, 2
      FROM racks r WHERE r.rack_id = 'RACK-B2'
      ON CONFLICT DO NOTHING
    `;
    await sql`
      INSERT INTO devices (rack_id, hostname, ip_addresses, hw_type, manufacturer, model, serial_number, install_date, os_version, notes, u_position, u_height)
      SELECT r.id, 'astera-taurus-01', ARRAY['10.0.2.20'], 'Smart Cable Module', 'Astera Labs', 'Taurus MXC Gen5', 'ASTTAURUS5X0033', '2024-03-15', 'FW 1.8', 'PCIe Gen5 Smart Cable Module', 36, 1
      FROM racks r WHERE r.rack_id = 'RACK-B2'
      ON CONFLICT DO NOTHING
    `;
    await sql`
      INSERT INTO devices (rack_id, hostname, ip_addresses, hw_type, manufacturer, model, serial_number, install_date, os_version, notes, u_position, u_height)
      SELECT r.id, 'pdu-b2-01', ARRAY[]::TEXT[], 'PDU', 'APC', 'AP8841', 'APCPDU8841X002', '2022-10-01', NULL, 'Rack PDU 42U', 1, 1
      FROM racks r WHERE r.rack_id = 'RACK-B2'
      ON CONFLICT DO NOTHING
    `;

    await sql`
      INSERT INTO devices (rack_id, hostname, ip_addresses, hw_type, manufacturer, model, serial_number, install_date, os_version, notes, u_position, u_height)
      SELECT r.id, 'router-wan-01', ARRAY['10.0.3.254'], 'Router', 'Cisco', 'ISR 4451', 'CISR4451X7712', '2023-07-22', 'IOS XE 17.6', NULL, 42, 1
      FROM racks r WHERE r.rack_id = 'RACK-C3'
      ON CONFLICT DO NOTHING
    `;
    await sql`
      INSERT INTO devices (rack_id, hostname, ip_addresses, hw_type, manufacturer, model, serial_number, install_date, os_version, notes, u_position, u_height)
      SELECT r.id, 'ap-mgmt-01', ARRAY['10.0.3.1'], 'Access Point', 'Aruba', 'AP-515', 'ARUBAP515X3301', '2024-01-15', 'AOS 8.10', 'Management AP', 40, 1
      FROM racks r WHERE r.rack_id = 'RACK-C3'
      ON CONFLICT DO NOTHING
    `;
    await sql`
      INSERT INTO devices (rack_id, hostname, ip_addresses, hw_type, manufacturer, model, serial_number, install_date, os_version, notes, u_position, u_height)
      SELECT r.id, 'pdu-c3-01', ARRAY[]::TEXT[], 'PDU', 'APC', 'AP7900', 'APCPDU7900X003', '2023-06-01', NULL, 'Rack PDU', 1, 1
      FROM racks r WHERE r.rack_id = 'RACK-C3'
      ON CONFLICT DO NOTHING
    `;

    // Seed spare / staged / decommissioned devices
    await sql`
      INSERT INTO devices (rack_id, storage_location_id, device_status, hostname, ip_addresses, hw_type, manufacturer, model, serial_number, install_date, notes)
      SELECT NULL, s.id, 'Spare', 'spare-sw-01', ARRAY[]::TEXT[], 'Switch', 'Cisco', 'Catalyst 9200', 'FDO2201X0B2', '2022-06-10', 'Spare switch — ready to deploy'
      FROM storage_locations s WHERE s.name = 'Storage Room A'
      ON CONFLICT DO NOTHING
    `;
    await sql`
      INSERT INTO devices (rack_id, storage_location_id, device_status, hostname, ip_addresses, hw_type, manufacturer, model, serial_number, install_date, notes)
      SELECT NULL, s.id, 'Staged', 'srv-staging-01', ARRAY[]::TEXT[], 'Server', 'Dell', 'PowerEdge R760', 'DELLR760X9901', '2024-11-01', 'Being staged for RACK-B2 — awaiting OS install'
      FROM storage_locations s WHERE s.name = 'Staging Area C3'
      ON CONFLICT DO NOTHING
    `;
    await sql`
      INSERT INTO devices (rack_id, storage_location_id, device_status, hostname, ip_addresses, hw_type, manufacturer, model, serial_number, install_date, notes)
      SELECT NULL, s.id, 'Decommissioned', 'old-fw-01', ARRAY[]::TEXT[], 'Firewall', 'Juniper', 'SRX345', 'JNPSRX345X0099', '2019-03-15', 'End of life — pending secure disposal. Contains config backups.'
      FROM storage_locations s WHERE s.name = 'Storage Room B'
      ON CONFLICT DO NOTHING
    `;

    await sql`
      INSERT INTO connections (from_device_id, to_device_id, connection_type, protocol, port_from, port_to, notes)
      SELECT a.id, b.id, 'Physical', 'PCIe', 'PCIe x16 Slot 1', 'PCIe Edge Connector', 'PCIe Gen5 x16 retimer link'
      FROM devices a, devices b
      WHERE a.hostname = 'srv-app-01' AND b.hostname = 'astera-aries-01'
      ON CONFLICT DO NOTHING
    `;
    await sql`
      INSERT INTO connections (from_device_id, to_device_id, connection_type, protocol, port_from, port_to, notes)
      SELECT a.id, b.id, 'Physical', 'CXL', 'CXL Port 0', 'CXL Host Port', 'CXL 2.0 memory expansion — 512GB'
      FROM devices a, devices b
      WHERE a.hostname = 'srv-app-01' AND b.hostname = 'astera-leo-01'
      ON CONFLICT DO NOTHING
    `;
    await sql`
      INSERT INTO connections (from_device_id, to_device_id, connection_type, protocol, port_from, port_to, notes)
      SELECT a.id, b.id, 'Physical', 'Ethernet', 'Gi1/0/1', 'eth0', '25GbE uplink'
      FROM devices a, devices b
      WHERE a.hostname = 'core-sw-01' AND b.hostname = 'srv-app-01'
      ON CONFLICT DO NOTHING
    `;
    await sql`
      INSERT INTO connections (from_device_id, to_device_id, connection_type, protocol, port_from, port_to, notes)
      SELECT a.id, b.id, 'Physical', 'Ethernet', 'Gi1/0/24', 'eth0', '10GbE trunk'
      FROM devices a, devices b
      WHERE a.hostname = 'core-sw-01' AND b.hostname = 'fw-edge-01'
      ON CONFLICT DO NOTHING
    `;
    await sql`
      INSERT INTO connections (from_device_id, to_device_id, connection_type, protocol, port_from, port_to, notes)
      SELECT a.id, b.id, 'Physical', 'PCIe', 'PCIe x16 Slot 2', 'SCM Port A', 'PCIe Gen5 Smart Cable Module'
      FROM devices a, devices b
      WHERE a.hostname = 'srv-db-01' AND b.hostname = 'astera-taurus-01'
      ON CONFLICT DO NOTHING
    `;
    await sql`
      INSERT INTO connections (from_device_id, to_device_id, connection_type, protocol, port_from, port_to, notes)
      SELECT a.id, b.id, 'Physical', 'Ethernet', 'xe-0/0/1', 'bond0', '10GbE LAG'
      FROM devices a, devices b
      WHERE a.hostname = 'dist-sw-02' AND b.hostname = 'srv-db-01'
      ON CONFLICT DO NOTHING
    `;
    await sql`
      INSERT INTO connections (from_device_id, to_device_id, connection_type, protocol, port_from, port_to, notes)
      SELECT a.id, b.id, 'Physical', 'Fiber', 'GE0/0/0', 'SFP+ Port 1', 'WAN uplink — single-mode fiber'
      FROM devices a, devices b
      WHERE a.hostname = 'router-wan-01' AND b.hostname = 'core-sw-01'
      ON CONFLICT DO NOTHING
    `;
    await sql`
      INSERT INTO connections (from_device_id, to_device_id, connection_type, protocol, port_from, port_to, notes)
      SELECT a.id, b.id, 'Physical', 'Power', 'Outlet C13-12', 'PSU1', 'Primary power feed'
      FROM devices a, devices b
      WHERE a.hostname = 'pdu-a1-01' AND b.hostname = 'srv-app-01'
      ON CONFLICT DO NOTHING
    `;
    await sql`
      INSERT INTO connections (from_device_id, to_device_id, connection_type, protocol, port_from, port_to, notes)
      SELECT a.id, b.id, 'Logical', 'Ethernet', 'TCP 5432', 'TCP 5432', 'App server → PostgreSQL database'
      FROM devices a, devices b
      WHERE a.hostname = 'srv-app-01' AND b.hostname = 'srv-db-01'
      ON CONFLICT DO NOTHING
    `;
    await sql`
      INSERT INTO connections (from_device_id, to_device_id, connection_type, protocol, port_from, port_to, notes)
      SELECT a.id, b.id, 'Logical', 'Other', 'I2C Mgmt', 'I2C Mgmt', 'Astera fabric management bus'
      FROM devices a, devices b
      WHERE a.hostname = 'astera-aries-01' AND b.hostname = 'astera-leo-01'
      ON CONFLICT DO NOTHING
    `;

    await sql`
      INSERT INTO logs (event_type, entity_type, message)
      VALUES ('SETUP', 'system', 'Database initialized successfully with connections and elevation data')
    `;

    return NextResponse.json({ success: true, message: 'Database initialized successfully' });
  } catch (error) {
    console.error('Setup error:', error);
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 });
  }
}
