import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@/lib/db';

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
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
      UPDATE devices SET
        rack_id              = ${rack_id || null},
        storage_location_id  = ${storage_location_id || null},
        device_status        = ${device_status || 'Active'},
        hostname             = ${hostname},
        ip_addresses         = ${ipArray},
        hw_type              = ${hw_type},
        manufacturer         = ${manufacturer},
        model                = ${model},
        serial_number        = ${serial_number},
        install_date         = ${install_date || null},
        os_version           = ${os_version},
        u_position           = ${u_position || null},
        u_height             = ${u_height || 1},
        notes                = ${notes},
        updated_at           = NOW()
      WHERE id = ${id}
      RETURNING *
    `;

    await sql`
      INSERT INTO logs (event_type, entity_type, entity_id, message)
      VALUES ('UPDATE', 'device', ${id}, ${`Device ${hostname} updated`})
    `;
    return NextResponse.json(rows[0]);
  } catch (error) {
    const { id } = await params;
    await sql`
      INSERT INTO logs (event_type, entity_type, entity_id, message, error_detail)
      VALUES ('ERROR', 'device', ${id}, 'Failed to update device', ${String(error)})
    `;
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    await sql`DELETE FROM devices WHERE id = ${id}`;
    await sql`
      INSERT INTO logs (event_type, entity_type, entity_id, message)
      VALUES ('DELETE', 'device', ${id}, 'Device deleted')
    `;
    return NextResponse.json({ success: true });
  } catch (error) {
    const { id } = await params;
    await sql`
      INSERT INTO logs (event_type, entity_type, entity_id, message, error_detail)
      VALUES ('ERROR', 'device', ${id}, 'Failed to delete device', ${String(error)})
    `;
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
