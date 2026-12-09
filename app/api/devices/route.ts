import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const rackId = searchParams.get('rack_id');

    let rows;
    if (rackId) {
      rows = await sql`
        SELECT d.*, r.rack_id AS rack_label
        FROM devices d
        JOIN racks r ON r.id = d.rack_id
        WHERE d.rack_id = ${rackId}
        ORDER BY d.hostname
      `;
    } else {
      rows = await sql`
        SELECT d.*, r.rack_id AS rack_label
        FROM devices d
        JOIN racks r ON r.id = d.rack_id
        ORDER BY r.rack_id, d.hostname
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
      rack_id, hostname, ip_addresses, hw_type, manufacturer,
      model, serial_number, install_date, os_version, notes
    } = body;

    if (!rack_id) {
      return NextResponse.json({ error: 'rack_id is required' }, { status: 400 });
    }

    const ipArray = Array.isArray(ip_addresses)
      ? ip_addresses
      : (ip_addresses || '').split(',').map((s: string) => s.trim()).filter(Boolean);

    const rows = await sql`
      INSERT INTO devices (
        rack_id, hostname, ip_addresses, hw_type, manufacturer,
        model, serial_number, install_date, os_version, notes
      )
      VALUES (
        ${rack_id}, ${hostname}, ${ipArray}, ${hw_type}, ${manufacturer},
        ${model}, ${serial_number}, ${install_date || null}, ${os_version}, ${notes}
      )
      RETURNING *
    `;

    await sql`
      INSERT INTO logs (event_type, entity_type, entity_id, message)
      VALUES ('CREATE', 'device', ${rows[0].id}, ${`Device ${hostname} created in rack ${rack_id}`})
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
