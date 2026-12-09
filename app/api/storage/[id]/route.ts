import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@/lib/db';

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const { name, building, description } = await req.json();
    const rows = await sql`
      UPDATE storage_locations
      SET name = ${name}, building = ${building}, description = ${description}, updated_at = NOW()
      WHERE id = ${id}
      RETURNING *
    `;
    await sql`
      INSERT INTO logs (event_type, entity_type, entity_id, message)
      VALUES ('UPDATE', 'storage_location', ${id}, ${`Storage location "${name}" updated`})
    `;
    return NextResponse.json(rows[0]);
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    await sql`DELETE FROM storage_locations WHERE id = ${id}`;
    await sql`
      INSERT INTO logs (event_type, entity_type, entity_id, message)
      VALUES ('DELETE', 'storage_location', ${id}, 'Storage location deleted')
    `;
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
