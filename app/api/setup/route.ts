import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';

export async function POST() {
  try {
    // Create tables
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
        contact_name TEXT,
        contact_email TEXT,
        contact_mobile TEXT,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      )
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS devices (
        id SERIAL PRIMARY KEY,
        rack_id INTEGER REFERENCES racks(id) ON DELETE CASCADE,
        hostname TEXT,
        ip_addresses TEXT[],
        hw_type TEXT,
        manufacturer TEXT,
        model TEXT,
        serial_number TEXT,
        install_date DATE,
        os_version TEXT,
        notes TEXT,
        last_ping_status TEXT DEFAULT 'unknown',
        last_ping_latency_ms INTEGER,
        last_pinged_at TIMESTAMPTZ,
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

    // Seed racks
    await sql`
      INSERT INTO racks (rack_id, building, location, contact_name, contact_email, contact_mobile)
      VALUES
        ('RACK-A1', 'Building A', 'Row 1, Col 1', 'Alice Chen', 'alice@example.com', '555-0101'),
        ('RACK-B2', 'Building B', 'Row 2, Col 3', 'Bob Martinez', 'bob@example.com', '555-0202'),
        ('RACK-C3', 'Building C', 'Row 3, Col 2', 'Carol Singh', 'carol@example.com', '555-0303')
      ON CONFLICT (rack_id) DO NOTHING
    `;

    // Seed devices for RACK-A1
    await sql`
      INSERT INTO devices (rack_id, hostname, ip_addresses, hw_type, manufacturer, model, serial_number, install_date, os_version, notes)
      SELECT r.id, 'core-sw-01', ARRAY['10.0.1.1','10.0.1.2'], 'Switch', 'Cisco', 'Catalyst 9300', 'FDO2301X0A1', '2023-03-15', 'IOS XE 17.9', 'Core switch'
      FROM racks r WHERE r.rack_id = 'RACK-A1'
      ON CONFLICT DO NOTHING
    `;

    await sql`
      INSERT INTO devices (rack_id, hostname, ip_addresses, hw_type, manufacturer, model, serial_number, install_date, os_version, notes)
      SELECT r.id, 'fw-edge-01', ARRAY['10.0.1.10'], 'Firewall', 'Palo Alto', 'PA-3220', 'PAL3220X9922', '2023-04-01', 'PAN-OS 10.2', 'Edge firewall'
      FROM racks r WHERE r.rack_id = 'RACK-A1'
      ON CONFLICT DO NOTHING
    `;

    await sql`
      INSERT INTO devices (rack_id, hostname, ip_addresses, hw_type, manufacturer, model, serial_number, install_date, os_version, notes)
      SELECT r.id, 'srv-app-01', ARRAY['10.0.1.20'], 'Server', 'Dell', 'PowerEdge R750', 'DELLR750X8871', '2023-05-10', 'Ubuntu 22.04', 'App server'
      FROM racks r WHERE r.rack_id = 'RACK-A1'
      ON CONFLICT DO NOTHING
    `;

    // Seed devices for RACK-B2
    await sql`
      INSERT INTO devices (rack_id, hostname, ip_addresses, hw_type, manufacturer, model, serial_number, install_date, os_version, notes)
      SELECT r.id, 'dist-sw-02', ARRAY['10.0.2.1'], 'Switch', 'Juniper', 'EX4300', 'JNP4300Z1122', '2022-11-20', 'Junos 21.4', 'Distribution switch'
      FROM racks r WHERE r.rack_id = 'RACK-B2'
      ON CONFLICT DO NOTHING
    `;

    await sql`
      INSERT INTO devices (rack_id, hostname, ip_addresses, hw_type, manufacturer, model, serial_number, install_date, os_version, notes)
      SELECT r.id, 'srv-db-01', ARRAY['10.0.2.10','10.0.2.11'], 'Server', 'HPE', 'ProLiant DL380', 'HPE380G10X5523', '2022-12-01', 'RHEL 8.6', 'Database server'
      FROM racks r WHERE r.rack_id = 'RACK-B2'
      ON CONFLICT DO NOTHING
    `;

    // Seed devices for RACK-C3
    await sql`
      INSERT INTO devices (rack_id, hostname, ip_addresses, hw_type, manufacturer, model, serial_number, install_date, os_version, notes)
      SELECT r.id, 'ap-mgmt-01', ARRAY['10.0.3.1'], 'Access Point', 'Aruba', 'AP-515', 'ARUBAP515X3301', '2024-01-15', 'AOS 8.10', 'Management AP'
      FROM racks r WHERE r.rack_id = 'RACK-C3'
      ON CONFLICT DO NOTHING
    `;

    await sql`
      INSERT INTO devices (rack_id, hostname, ip_addresses, hw_type, manufacturer, model, serial_number, install_date, os_version, notes)
      SELECT r.id, 'router-wan-01', ARRAY['10.0.3.254'], 'Router', 'Cisco', 'ISR 4451', 'CISR4451X7712', '2023-07-22', 'IOS XE 17.6', NULL
      FROM racks r WHERE r.rack_id = 'RACK-C3'
      ON CONFLICT DO NOTHING
    `;

    await sql`
      INSERT INTO logs (event_type, entity_type, message)
      VALUES ('SETUP', 'system', 'Database initialized successfully')
    `;

    return NextResponse.json({ success: true, message: 'Database initialized successfully' });
  } catch (error) {
    console.error('Setup error:', error);
    return NextResponse.json(
      { success: false, error: String(error) },
      { status: 500 }
    );
  }
}
