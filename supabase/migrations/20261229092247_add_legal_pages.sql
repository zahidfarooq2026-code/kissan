/*
# Add legal pages (KISSAN branding)

1. Plain-English explanation
   The storefront has routes for Privacy Policy, Terms & Conditions,
   Shipping Policy and Cancellation & Refund Policy. These read their
   content from the `pages` table by slug. This migration seeds those four
   pages so the routes display real content instead of an empty page.

2. Modified Tables
   - `pages`: inserts one row per legal page (slug, title, body).
     FAQ page is untouched.

3. Security
   - No changes. `pages` already has a public SELECT policy.

4. Important notes
   - Idempotent: rows conflict on slug and are skipped if present.
   - Content is KISSAN-branded.
*/

INSERT INTO pages (slug, title, body) VALUES
  ('privacy-policy', 'Privacy Policy', $BODY$
KISSAN DRY FRUIT respects your privacy. We collect only the information needed to fulfil your order and improve your experience.

## What we collect
- Name, contact details and shipping address at checkout
- Email address for order updates and (with consent) newsletters
- Payment information is processed by our payment gateway; we never store card details

## How we use it
We use your information to process orders, provide customer support and, only with your consent, send occasional updates. We do not sell your personal information.

## Data retention
You may request deletion of your account and associated data at any time by contacting us.
$BODY$),
  ('terms-and-conditions', 'Terms & Conditions', $BODY$
By using this store you agree to the following terms.

## Orders
All orders are subject to availability. We reserve the right to cancel an order with a full refund if a product becomes unavailable or an error in pricing occurs.

## Prices
Prices are listed in Indian Rupees and may change without notice. The price charged is the one shown at the time of order placement.

## Accounts
You are responsible for maintaining the confidentiality of your account credentials.

## Governing law
These terms are governed by the laws of India.
$BODY$),
  ('shipping-policy', 'Shipping Policy', $BODY$
We ship across India.

## Charges
A flat shipping fee applies per order and is shown at checkout. Orders above the free-shipping threshold qualify for free delivery.

## Timelines
Orders are dispatched within 24-48 hours. Delivery typically takes 3-7 working days depending on destination. Items are packed to withstand transit.

## Tracking
A tracking number is issued once your order ships and appears on the Track Order page.
$BODY$),
  ('cancellation-refund', 'Cancellation & Refund Policy', $BODY$
## Cancellations
You may cancel an unshipped order by contacting us. Once shipped, an order cannot be cancelled.

## Refunds
Approved refunds are processed to the original payment method within 5-7 working days. COD refunds are made via bank transfer.

## Damaged goods
If a product arrives damaged, contact us within 48 hours of delivery with photographs and we will replace or refund the item.
$BODY$)
ON CONFLICT (slug) DO NOTHING;
