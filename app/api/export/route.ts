import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import * as XLSX from 'xlsx';

export async function GET() {
  try {
    const devices = await sql`
      SELECT
        r.rack_id AS "Rack ID",
        r.building AS "Building",
        r.location AS "Location",
        r.contact_name AS "Rack Contact",
        r.contact_email AS "Rack Email",
        r.contact_mobile AS "Rack Mobile",
        d.hostname AS "Hostname",
        array_to_string(d.ip_addresses, ', ') AS "IP Addresses",
        d.hw_type AS "HW Type",
        d.manufacturer AS "Manufacturer",
        d.model AS "Model",
        d.serial_number AS "Serial Number",
        TO_CHAR(d.install_date, 'YYYY-MM-DD') AS "Install Date",
        d.os_version AS "OS Version",
        d.last_ping_status AS "Ping Status",
        d.last_ping_latency_ms AS "Latency (ms)",
        TO_CHAR(d.last_pinged_at, 'YYYY-MM-DD HH24:MI:SS') AS "Last Pinged",
        d.notes AS "Notes"
      FROM devices d
      JOIN racks r ON r.id = d.rack_id
      ORDER BY r.rack_id, d.hostname
    `;

    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(devices);

    // Auto-fit column widths
    const colWidths = Object.keys(devices[0] || {}).map((key) => ({
      wch: Math.max(key.length, 15),
    }));
    ws['!cols'] = colWidths;

    XLSX.utils.book_append_sheet(wb, ws, 'Devices');

    // Add rack contacts sheet
    const racks = await sql`
      SELECT
        rack_id AS "Rack ID",
        building AS "Building",
        location AS "Location",
        contact_name AS "Contact Name",
        contact_email AS "Contact Email",
        contact_mobile AS "Contact Mobile"
      FROM racks
      ORDER BY rack_id
    `;

    const ws2 = XLSX.utils.json_to_sheet(racks);
    XLSX.utils.book_append_sheet(wb, ws2, 'Rack Contacts');

    const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });

    await sql`
      INSERT INTO logs (event_type, entity_type, message)
      VALUES ('EXPORT', 'device', 'Device list exported to Excel')
    `;

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="datacenter-devices-${new Date().toISOString().slice(0, 10)}.xlsx"`,
      },
    });
  } catch (error) {
    await sql`
      INSERT INTO logs (event_type, entity_type, message, error_detail)
      VALUES ('ERROR', 'export', 'Export failed', ${String(error)})
    `;
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
