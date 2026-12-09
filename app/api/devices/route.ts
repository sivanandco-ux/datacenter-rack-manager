import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const rackId = searchParams.get('rack_id');

    let rows;
    if (rackId) {
      rows = await sql`
        SELECT d.*, r.rack_id AS rack_label, s.name AS storage_location_name
        FROM devices d
        LEFT JOIN racks r ON r.id = d.rack_id
        LEFT JOIN storage_locations s ON s.id = d.storage_location_id
        WHERE d.rack_id = ${rackId}
        ORDER BY d.hostname
      `;
    } else {
      rows = await sql`
        SELECT d.*, r.rack_id AS rack_label, s.name AS storage_location_name
        FROM devices d
        LEFT JOIN racks r ON r.id = d.rack_id
        LEFT JOIN storage_locations s ON s.id = d.storage_location_id
        ORDER BY d.device_status, r.rack_id, d.hostname
      `;
    }
    return NextResponse.json(rows);
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      rack_id, storage_location_id, device_status,
      hostname, ip_addresses, hw_type, manufacturer,
      model, serial_number, install_date, os_version,
      u_position, u_height, notes
    } = body;

    const ipArray = Array.isArray(ip_addresses)
      ? ip_addresses
      : (ip_addresses || '').split(',').map((s: string) => s.trim()).filter(Boolean);

    const rows = await sql`
      INSERT INTO devices (
        rack_id, storage_location_id, device_status,
        hostname, ip_addresses, hw_type, manufacturer,
        model, serial_number, install_date, os_version,
        u_position, u_height, notes
      )
      VALUES (
        ${rack_id || null}, ${storage_location_id || null}, ${device_status || 'Active'},
        ${hostname}, ${ipArray}, ${hw_type}, ${manufacturer},
        ${model}, ${serial_number}, ${install_date || null}, ${os_version},
        ${u_position || null}, ${u_height || 1}, ${notes}
      )
      RETURNING *
    `;

    await sql`
      INSERT INTO logs (event_type, entity_type, entity_id, message)
      VALUES ('CREATE', 'device', ${rows[0].id}, ${`Device ${hostname || 'unnamed'} created`})
    `;

    return NextResponse.json(rows[0], { status: 201 });
  } catch (error) {
    await sql`
      INSERT INTO logs (event_type, entity_type, message, error_detail)
      VALUES ('ERROR', 'device', 'Failed to create device', ${String(error)})
    `;
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
