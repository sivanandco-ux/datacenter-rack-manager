import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@/lib/db';

// Simulated ping — returns realistic random status and latency
function simulatePing(): { status: 'up' | 'down' | 'degraded'; latency_ms: number } {
  const rand = Math.random();
  if (rand < 0.75) {
    return { status: 'up', latency_ms: Math.floor(Math.random() * 40) + 1 };
  } else if (rand < 0.90) {
    return { status: 'degraded', latency_ms: Math.floor(Math.random() * 300) + 100 };
  } else {
    return { status: 'down', latency_ms: 0 };
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { device_id } = body;

    if (device_id) {
      // Ping a single device
      const result = simulatePing();
      await sql`
        UPDATE devices
        SET
          last_ping_status = ${result.status},
          last_ping_latency_ms = ${result.latency_ms},
          last_pinged_at = NOW()
        WHERE id = ${device_id}
      `;

      await sql`
        INSERT INTO logs (event_type, entity_type, entity_id, message, metadata)
        VALUES ('PING', 'device', ${device_id}, ${`Ping ${result.status}`}, ${JSON.stringify(result)})
      `;

      return NextResponse.json({ device_id, ...result });
    } else {
      // Ping all devices
      const devices = await sql`SELECT id FROM devices`;
      const results = [];

      for (const device of devices) {
        const result = simulatePing();
        await sql`
          UPDATE devices
          SET
            last_ping_status = ${result.status},
            last_ping_latency_ms = ${result.latency_ms},
            last_pinged_at = NOW()
          WHERE id = ${device.id}
        `;
        results.push({ device_id: device.id, ...result });
      }

      await sql`
        INSERT INTO logs (event_type, entity_type, message, metadata)
        VALUES ('PING_ALL', 'device', ${`Pinged ${results.length} devices`}, ${JSON.stringify({ count: results.length })})
      `;

      return NextResponse.json({ pinged: results.length, results });
    }
  } catch (error) {
    await sql`
      INSERT INTO logs (event_type, entity_type, message, error_detail)
      VALUES ('ERROR', 'ping', 'Ping operation failed', ${String(error)})
    `;
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
