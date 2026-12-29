// Razorpay checkout: server-side order creation + signature verification.
// Secrets required (set via Supabase edge function secrets):
//   RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET
// Actions:
//   create  — creates a Razorpay order for a pending store order
//   verify  — verifies checkout signature, marks order paid (idempotent)
import { createClient } from 'npm:@supabase/supabase-js@2.57.4';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    if (req.method !== 'POST') {
      return json({ error: 'Method not allowed' }, 405);
    }

    const keyId = Deno.env.get('RAZORPAY_KEY_ID');
    const keySecret = Deno.env.get('RAZORPAY_KEY_SECRET');
    if (!keyId || !keySecret) {
      return json({ error: 'Razorpay is not configured. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET secrets.' }, 503);
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    );

    const body = await req.json().catch(() => null);
    if (!body || typeof body.action !== 'string') {
      return json({ error: 'Missing action' }, 400);
    }

    const auth = await getUserFromRequest(req, supabase);
    if (auth.error) return json({ error: auth.error }, auth.status);

    if (body.action === 'create') {
      return await handleCreate(body, supabase, keyId, keySecret, auth.userId!);
    }
    if (body.action === 'verify') {
      return await handleVerify(body, supabase);
    }
    return json({ error: 'Unknown action' }, 400);
  } catch (err) {
    return json({ error: err instanceof Error ? err.message : 'Server error' }, 500);
  }
});

function json(data: unknown, status: number) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

async function getUserFromRequest(req: Request, supabase: ReturnType<typeof createClient>) {
  const authHeader = req.headers.get('Authorization') ?? '';
  const token = authHeader.replace('Bearer ', '');
  if (!token) return { error: 'Authentication required', status: 401 };
  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data?.user) return { error: 'Invalid session', status: 401 };
  return { userId: data.user.id };
}

async function handleCreate(
  body: { orderNumber?: string; amount?: number },
  supabase: ReturnType<typeof createClient>,
  keyId: string,
  keySecret: string,
  sessionUserId: string,
) {
  const orderNumber = String(body.orderNumber ?? '').trim();
  if (!orderNumber) return json({ error: 'Missing orderNumber' }, 400);

  const { data: order, error: orderError } = await supabase
    .from('orders')
    .select('id, order_number, total, payment_status, payment_method, email, full_name, phone, user_id')
    .eq('order_number', orderNumber)
    .maybeSingle();
  if (orderError || !order) return json({ error: 'Order not found' }, 404);

  // Orders placed while signed in may only be paid by their owner.
  // Guest orders (user_id null) have no owner to check.
  if (order.user_id && order.user_id !== sessionUserId) {
    return json({ error: 'Not authorised for this order' }, 403);
  }

  if (order.payment_method !== 'online') {
    return json({ error: 'This order is not set up for online payment' }, 400);
  }
  if (order.payment_status === 'paid') {
    return json({ error: 'This order is already paid' }, 409);
  }

  const amountPaise = Math.round(Number(order.total) * 100);
  if (body.amount !== undefined && Math.abs(Number(body.amount) - amountPaise) > 1) {
    return json({ error: 'Amount mismatch with stored order' }, 400);
  }

  const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${btoa(`${keyId}:${keySecret}`)}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      amount: amountPaise,
      currency: 'INR',
      receipt: order.order_number,
      notes: { order_number: order.order_number },
    }),
  });
  const rzpData = await rzpRes.json();
  if (!rzpRes.ok || !rzpData?.id) {
    return json({ error: rzpData?.error?.description ?? 'Razorpay order creation failed' }, 502);
  }

  await supabase
    .from('orders')
    .update({ razorpay_order_id: rzpData.id })
    .eq('id', order.id);

  await supabase.from('payments').insert({
    order_id: order.id,
    provider: 'razorpay',
    method: 'razorpay',
    amount: Number(order.total),
    status: 'created',
    provider_order_id: rzpData.id,
  });

  return json({ keyId, razorpayOrderId: rzpData.id, amount: amountPaise, currency: 'INR' });
}

async function handleVerify(
  body: { orderNumber?: string; razorpayOrderId?: string; razorpayPaymentId?: string; razorpaySignature?: string },
  supabase: ReturnType<typeof createClient>,
) {
  const { orderNumber, razorpayOrderId, razorpayPaymentId, razorpaySignature } = body;
  if (!orderNumber || !razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
    return json({ error: 'Missing verification fields' }, 400);
  }

  const keySecret = Deno.env.get('RAZORPAY_KEY_SECRET')!;
  const expected = await hmacSha256Hex(`${razorpayOrderId}|${razorpayPaymentId}`, keySecret);
  if (!timingSafeEqual(expected, razorpaySignature)) {
    return json({ error: 'Signature verification failed' }, 400);
  }

  const { data: order } = await supabase
    .from('orders')
    .select('id, payment_status, razorpay_order_id')
    .eq('order_number', orderNumber)
    .maybeSingle();
  if (!order) return json({ error: 'Order not found' }, 404);
  if (order.razorpay_order_id && order.razorpay_order_id !== razorpayOrderId) {
    return json({ error: 'Payment does not match this order' }, 400);
  }

  // Idempotent: only transition pending -> paid
  if (order.payment_status !== 'paid') {
    await supabase
      .from('orders')
      .update({
        payment_status: 'paid',
        razorpay_payment_id: razorpayPaymentId,
        razorpay_signature: razorpaySignature,
      })
      .eq('id', order.id)
      .eq('payment_status', 'pending');
  }

  await supabase
    .from('payments')
    .update({
      status: 'captured',
      provider_payment_id: razorpayPaymentId,
      signature_verified: true,
      raw: { razorpay_order_id: razorpayOrderId, razorpay_payment_id: razorpayPaymentId },
    })
    .eq('order_id', order.id)
    .eq('provider_order_id', razorpayOrderId);

  return json({ ok: true, paymentStatus: 'paid' });
}

async function hmacSha256Hex(payload: string, secret: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(payload));
  return Array.from(new Uint8Array(sig)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
