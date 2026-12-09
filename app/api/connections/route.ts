import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@/lib/db';

export async function GET() {
  try {
    const rows = await sql`
      SELECT
        c.*,
        fd.hostname AS from_hostname,
        td.hostname AS to_hostname,
        fr.rack_id  AS from_rack,
        tr.rack_id  AS to_rack
      FROM connections c
      JOIN devices fd ON fd.id = c.from_device_id
      JOIN devices td ON td.id = c.to_device_id
      JOIN racks   fr ON fr.id = fd.rack_id
      JOIN racks   tr ON tr.id = td.rack_id
      ORDER BY c.connection_type, c.protocol
    `;
    return NextResponse.json(rows);
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { from_device_id, to_device_id, connection_type, protocol, port_from, port_to, notes } = body;

    if (!from_device_id || !to_device_id) {
      return NextResponse.json({ error: 'from_device_id and to_device_id are required' }, { status: 400 });
    }

    const rows = await sql`
      INSERT INTO connections (from_device_id, to_device_id, connection_type, protocol, port_from, port_to, notes)
      VALUES (${from_device_id}, ${to_device_id}, ${connection_type}, ${protocol}, ${port_from}, ${port_to}, ${notes})
      RETURNING *
    `;

    await sql`
      INSERT INTO logs (event_type, entity_type, entity_id, message)
      VALUES ('CREATE', 'connection', ${rows[0].id}, ${`Connection created: ${protocol} ${connection_type}`})
    `;

    return NextResponse.json(rows[0], { status: 201 });
  } catch (error) {
    await sql`
      INSERT INTO logs (event_type, entity_type, message, error_detail)
      VALUES ('ERROR', 'connection', 'Failed to create connection', ${String(error)})
    `;
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
