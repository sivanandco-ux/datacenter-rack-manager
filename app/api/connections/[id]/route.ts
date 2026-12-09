import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@/lib/db';

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { from_device_id, to_device_id, connection_type, protocol, port_from, port_to, notes } = body;

    const rows = await sql`
      UPDATE connections
      SET
        from_device_id  = ${from_device_id},
        to_device_id    = ${to_device_id},
        connection_type = ${connection_type},
        protocol        = ${protocol},
        port_from       = ${port_from},
        port_to         = ${port_to},
        notes           = ${notes},
        updated_at      = NOW()
      WHERE id = ${id}
      RETURNING *
    `;

    await sql`
      INSERT INTO logs (event_type, entity_type, entity_id, message)
      VALUES ('UPDATE', 'connection', ${id}, 'Connection updated')
    `;

    return NextResponse.json(rows[0]);
  } catch (error) {
    const { id } = await params;
    await sql`
      INSERT INTO logs (event_type, entity_type, entity_id, message, error_detail)
      VALUES ('ERROR', 'connection', ${id}, 'Failed to update connection', ${String(error)})
    `;
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    await sql`DELETE FROM connections WHERE id = ${id}`;

    await sql`
      INSERT INTO logs (event_type, entity_type, entity_id, message)
      VALUES ('DELETE', 'connection', ${id}, 'Connection deleted')
    `;

    return NextResponse.json({ success: true });
  } catch (error) {
    const { id } = await params;
    await sql`
      INSERT INTO logs (event_type, entity_type, entity_id, message, error_detail)
      VALUES ('ERROR', 'connection', ${id}, 'Failed to delete connection', ${String(error)})
    `;
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
