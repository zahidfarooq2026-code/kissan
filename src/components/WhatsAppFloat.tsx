import { MessageCircle } from 'lucide-react';
import { useCart, useSettings } from '@/lib/store';
import { formatPrice } from '@/lib/types';

export function WhatsAppFloat() {
  const { settings } = useSettings();
  const { items, total } = useCart();

  if (!settings.whatsappNumber) return null;

  let message = 'Hello KASSAN DRY FRUIT, I would like to ask about your products.';
  if (items.length > 0) {
    const lines = items.map((i) => `• ${i.name} (${i.variantLabel}) × ${i.quantity} — ${formatPrice(i.price * i.quantity)}`);
    message = `Hello KASSAN DRY FRUIT, I would like to order:\n\n${lines.join('\n')}\n\nOrder total: ${formatPrice(total)}`;
  }
  const href = `https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(message)}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Order on WhatsApp"
      className="fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg shadow-black/20 transition-transform hover:scale-110"
    >
      <MessageCircle className="h-7 w-7" />
    </a>
  );
}
