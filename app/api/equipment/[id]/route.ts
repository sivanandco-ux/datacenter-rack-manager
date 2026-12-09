import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@/lib/db';

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await req.json();
    const {
      name, category_id, rack_id, storage_location_id,
      manufacturer, model, asset_tag, quantity,
      u_position, u_height, notes
    } = body;

    const rows = await sql`
      UPDATE equipment SET
        name                = ${name},
        category_id         = ${category_id || null},
        rack_id             = ${rack_id || null},
        storage_location_id = ${storage_location_id || null},
        manufacturer        = ${manufacturer || null},
        model               = ${model || null},
        asset_tag           = ${asset_tag || null},
        quantity            = ${quantity || 1},
        u_position          = ${u_position || null},
        u_height            = ${u_height || 1},
        notes               = ${notes || null},
        updated_at          = NOW()
      WHERE id = ${id}
      RETURNING *
    `;
    await sql`
      INSERT INTO logs (event_type, entity_type, entity_id, message)
      VALUES ('UPDATE', 'equipment', ${id}, ${`Equipment "${name}" updated`})
    `;
    return NextResponse.json(rows[0]);
  } catch (error) {
    const { id } = await params;
    await sql`
      INSERT INTO logs (event_type, entity_type, entity_id, message, error_detail)
      VALUES ('ERROR', 'equipment', ${id}, 'Failed to update equipment', ${String(error)})
    `;
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    await sql`DELETE FROM equipment WHERE id = ${id}`;
    await sql`
      INSERT INTO logs (event_type, entity_type, entity_id, message)
      VALUES ('DELETE', 'equipment', ${id}, 'Equipment deleted')
    `;
    return NextResponse.json({ success: true });
  } catch (error) {
    const { id } = await params;
    await sql`
      INSERT INTO logs (event_type, entity_type, entity_id, message, error_detail)
      VALUES ('ERROR', 'equipment', ${id}, 'Failed to delete equipment', ${String(error)})
    `;
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
