import { NextRequest, NextResponse } from 'next/server';
import { createEdgeClient } from '@/lib/supabase/edge';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ALLOWED_EVENT_TYPES = new Set(['page_view', 'whatsapp_order']);

export async function POST(req: NextRequest) {
  try {
    let body: unknown;
    const contentType = req.headers.get('content-type') || '';

    if (contentType.includes('application/json')) {
      body = await req.json();
    } else {
      const text = await req.text();
      try {
        body = JSON.parse(text);
      } catch {
        body = {};
      }
    }

    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
    }

    const { storeId, eventType, meta } = body as Record<string, unknown>;

    if (typeof storeId !== 'string' || !UUID_REGEX.test(storeId)) {
      return NextResponse.json({ error: 'Invalid storeId' }, { status: 400 });
    }

    if (typeof eventType !== 'string' || !ALLOWED_EVENT_TYPES.has(eventType)) {
      return NextResponse.json({ error: 'Invalid eventType' }, { status: 400 });
    }

    const safeMeta =
      meta && typeof meta === 'object' && !Array.isArray(meta)
        ? (meta as Record<string, unknown>)
        : {};

    // Try logging to Supabase if configured; fail silently if offline
    try {
      const supabase = createEdgeClient();
      await supabase.from('store_events').insert({
        store_id: storeId,
        event_type: eventType,
        meta: safeMeta,
      });
    } catch (dbErr) {
      // Telemetry should never block or fail client operations
      console.warn('Telemetry event skipped db insert:', dbErr);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Events route error:', error);
    return NextResponse.json({ error: 'Internal Error' }, { status: 500 });
  }
}
