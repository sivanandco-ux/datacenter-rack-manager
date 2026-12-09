import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@/lib/db';

export async function GET() {
  try {
    const rows = await sql`
      SELECT s.*, COUNT(d.id)::int AS device_count
      FROM storage_locations s
      LEFT JOIN devices d ON d.storage_location_id = s.id
      GROUP BY s.id
      ORDER BY s.name
    `;
    return NextResponse.json(rows);
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, building, description } = body;
    if (!name) return NextResponse.json({ error: 'name is required' }, { status: 400 });

    const rows = await sql`
      INSERT INTO storage_locations (name, building, description)
      VALUES (${name}, ${building}, ${description})
      RETURNING *
    `;
    await sql`
      INSERT INTO logs (event_type, entity_type, entity_id, message)
      VALUES ('CREATE', 'storage_location', ${rows[0].id}, ${`Storage location "${name}" created`})
    `;
    return NextResponse.json(rows[0], { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
