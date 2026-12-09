import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@/lib/db';

export async function GET() {
  try {
    const rows = await sql`
      SELECT r.*, COUNT(d.id)::int AS device_count
      FROM racks r
      LEFT JOIN devices d ON d.rack_id = r.id
      GROUP BY r.id
      ORDER BY r.rack_id
    `;
    return NextResponse.json(rows);
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { rack_id, building, location, contact_name, contact_email, contact_mobile } = body;

    if (!rack_id) {
      return NextResponse.json({ error: 'rack_id is required' }, { status: 400 });
    }

    const rows = await sql`
      INSERT INTO racks (rack_id, building, location, contact_name, contact_email, contact_mobile)
      VALUES (${rack_id}, ${building}, ${location}, ${contact_name}, ${contact_email}, ${contact_mobile})
      RETURNING *
    `;

    await sql`
      INSERT INTO logs (event_type, entity_type, entity_id, message)
      VALUES ('CREATE', 'rack', ${rows[0].id}, ${`Rack ${rack_id} created`})
    `;

    return NextResponse.json(rows[0], { status: 201 });
  } catch (error) {
    await sql`
      INSERT INTO logs (event_type, entity_type, message, error_detail)
      VALUES ('ERROR', 'rack', 'Failed to create rack', ${String(error)})
    `;
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
