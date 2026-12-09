import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@/lib/db';

export async function GET() {
  try {
    const rows = await sql`
      SELECT
        e.*,
        ec.name  AS category_name,
        r.rack_id AS rack_label,
        s.name   AS storage_location_name
      FROM equipment e
      LEFT JOIN equipment_categories ec ON ec.id = e.category_id
      LEFT JOIN racks r                 ON r.id  = e.rack_id
      LEFT JOIN storage_locations s     ON s.id  = e.storage_location_id
      ORDER BY ec.name NULLS LAST, e.name
    `;
    return NextResponse.json(rows);
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      name, category_id, rack_id, storage_location_id,
      manufacturer, model, asset_tag, quantity,
      u_position, u_height, notes
    } = body;

    if (!name?.trim()) return NextResponse.json({ error: 'name is required' }, { status: 400 });

    const rows = await sql`
      INSERT INTO equipment (
        name, category_id, rack_id, storage_location_id,
        manufacturer, model, asset_tag, quantity,
        u_position, u_height, notes
      )
      VALUES (
        ${name.trim()},
        ${category_id || null},
        ${rack_id || null},
        ${storage_location_id || null},
        ${manufacturer || null},
        ${model || null},
        ${asset_tag || null},
        ${quantity || 1},
        ${u_position || null},
        ${u_height || 1},
        ${notes || null}
      )
      RETURNING *
    `;

    await sql`
      INSERT INTO logs (event_type, entity_type, entity_id, message)
      VALUES ('CREATE', 'equipment', ${rows[0].id}, ${`Equipment "${name}" added`})
    `;
    return NextResponse.json(rows[0], { status: 201 });
  } catch (error) {
    await sql`
      INSERT INTO logs (event_type, entity_type, message, error_detail)
      VALUES ('ERROR', 'equipment', 'Failed to add equipment', ${String(error)})
    `;
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
