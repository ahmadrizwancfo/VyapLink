import { NextRequest, NextResponse } from 'next/server';
import { createEdgeClient } from '@/lib/supabase/edge';

export async function POST(req: NextRequest) {
  try {
    let body: any;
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

    const { storeId, eventType, meta } = body;

    if (!storeId || !eventType) {
      return NextResponse.json({ error: 'Missing storeId or eventType' }, { status: 400 });
    }

    // Try logging to Supabase if configured; fail silently if offline
    try {
      const supabase = createEdgeClient();
      await supabase.from('store_events').insert({
        store_id: storeId,
        event_type: eventType,
        meta: meta || {},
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
