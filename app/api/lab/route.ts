import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@/lib/db';

export async function GET() {
  try {
    const rows = await sql`SELECT * FROM lab LIMIT 1`;
    return NextResponse.json(rows[0] || null);
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, contact_name, contact_email, contact_mobile } = body;

    const rows = await sql`
      UPDATE lab
      SET
        name = ${name},
        contact_name = ${contact_name},
        contact_email = ${contact_email},
        contact_mobile = ${contact_mobile},
        updated_at = NOW()
      WHERE id = (SELECT id FROM lab LIMIT 1)
      RETURNING *
    `;

    await sql`
      INSERT INTO logs (event_type, entity_type, message)
      VALUES ('UPDATE', 'lab', 'Lab contact updated')
    `;

    return NextResponse.json(rows[0]);
  } catch (error) {
    await sql`
      INSERT INTO logs (event_type, entity_type, message, error_detail)
      VALUES ('ERROR', 'lab', 'Failed to update lab contact', ${String(error)})
    `;
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
