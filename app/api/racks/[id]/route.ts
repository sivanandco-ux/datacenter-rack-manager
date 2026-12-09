import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@/lib/db';

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { rack_id, building, location, contact_name, contact_email, contact_mobile } = body;

    const rows = await sql`
      UPDATE racks
      SET
        rack_id = ${rack_id},
        building = ${building},
        location = ${location},
        contact_name = ${contact_name},
        contact_email = ${contact_email},
        contact_mobile = ${contact_mobile},
        updated_at = NOW()
      WHERE id = ${id}
      RETURNING *
    `;

    await sql`
      INSERT INTO logs (event_type, entity_type, entity_id, message)
      VALUES ('UPDATE', 'rack', ${id}, ${`Rack ${rack_id} updated`})
    `;

    return NextResponse.json(rows[0]);
  } catch (error) {
    const { id } = await params;
    await sql`
      INSERT INTO logs (event_type, entity_type, entity_id, message, error_detail)
      VALUES ('ERROR', 'rack', ${id}, 'Failed to update rack', ${String(error)})
    `;
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    await sql`DELETE FROM racks WHERE id = ${id}`;

    await sql`
      INSERT INTO logs (event_type, entity_type, entity_id, message)
      VALUES ('DELETE', 'rack', ${id}, 'Rack deleted')
    `;

    return NextResponse.json({ success: true });
  } catch (error) {
    const { id } = await params;
    await sql`
      INSERT INTO logs (event_type, entity_type, entity_id, message, error_detail)
      VALUES ('ERROR', 'rack', ${id}, 'Failed to delete rack', ${String(error)})
    `;
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
