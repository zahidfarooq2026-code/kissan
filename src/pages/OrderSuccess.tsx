import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, MessageCircle, Clock } from 'lucide-react';
import { usePageMeta } from '@/lib/seo';

export function OrderSuccess() {
  usePageMeta('Order Confirmation', 'Thank you for your KASSAN DRY FRUIT order.');
  const [params] = useSearchParams();
  const number = params.get('number');
  const method = params.get('method');

  const [trackResult, setTrackResult] = useState<string | null>(null);

  useEffect(() => {
    document.title = 'Order Confirmation | KASSAN DRY FRUIT';
  }, []);

  const headline = method === 'whatsapp'
    ? 'Your WhatsApp order is ready'
    : method === 'online'
      ? 'Order received'
      : 'Order placed — payment pending on delivery';

  return (
    <div className="mx-auto max-w-2xl px-4 py-20 text-center">
      <CheckCircle2 className="mx-auto h-14 w-14 text-saffron" />
      <h1 className="section-title mt-4">{headline}</h1>
      {method === 'whatsapp' ? (
        <p className="mt-4 text-forest/75 leading-relaxed">
          We've opened WhatsApp with your order details prefilled. Send the message to confirm availability,
          pricing and delivery with our team. Your order will be processed once confirmed.
        </p>
      ) : method === 'online' ? (
        <p className="mt-4 text-forest/75 leading-relaxed">
          Your order has been recorded. Online payment completes through Razorpay's secure checkout — once your
          payment is verified on our server, the order status updates to paid automatically. If the payment window
          did not open, our team will contact you with a secure payment link.
        </p>
      ) : (
        <p className="mt-4 text-forest/75 leading-relaxed">
          Your COD order is saved and marked <strong>payment pending</strong>. Please keep{' '}
          {number && <strong>order {number}</strong>} handy — our team may call to confirm the order before dispatch.
        </p>
      )}

      {number && (
        <div className="mt-6 inline-block bg-white border border-forest/10 px-6 py-4">
          <p className="text-xs uppercase tracking-wider text-olive">Order Number</p>
          <p className="mt-1 font-display text-2xl font-semibold text-forest">{number}</p>
        </div>
      )}

      <div className="mt-8 space-y-3 text-sm">
        <p className="flex items-center justify-center gap-2 text-forest/70">
          <Clock className="h-4 w-4 text-saffron" /> Track anytime from the order tracking page.
        </p>
        {trackResult && <p className="text-forest/70">{trackResult}</p>}
      </div>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to={`/track-order${number ? `?number=${number}` : ''}`} className="btn-primary">Track Order</Link>
        <Link to="/shop" className="btn-outline">Continue Shopping</Link>
        {method === 'whatsapp' && (
          <span className="btn-outline border-[#25D366] text-[#128C4A] pointer-events-none">
            <MessageCircle className="h-4 w-4" /> WhatsApp message opened
          </span>
        )}
      </div>
    </div>
  );
}
