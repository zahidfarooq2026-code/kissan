# Project memory

## Product intent & audience

- "Kassan" — dry fruit e-commerce store with shop, cart, checkout, order tracking, customer accounts, coupons, and admin pages.
- Audience inferred: online retail customers purchasing dry fruits.

## Brand personality & voice

- No explicit brand voice established yet.

## Visual design & UX direction

- No visual/UX context inferred yet.

## Decisions, constraints & rationale

- Project source was originally packed in a zip; extracted into project root to run (Vite + React).
- Checkout uses Razorpay via a deployed serverless checkout function; redeployed after updates.
- Backend is a database-backed store: app expects ~16 tables (settings, products, categories, orders, customer accounts, coupons, etc.) with row-level access rules.
- Root cause of site-wide errors diagnosed: the imported zip contained only a small permissions file (payment-related), not the database schema — the connected database was completely empty, so every page (shop, checkout, order tracking, admin) fails with "table not found".
- Planned fix (proposed, not yet applied): create the full schema matched to the app's data layer, plus starter products/categories so the shop isn't blank.

## Open questions & assumptions

- No `.bolt/prompt` global instructions present.
- Admin pages' auth model unverified.
- Razorpay configuration/credentials handling in the checkout function not yet reviewed.
- Awaiting user confirmation before applying the database schema migration.