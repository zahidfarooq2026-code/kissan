# Project memory

## Product intent & audience

- "Kassan" — dry fruit e-commerce store with shop, cart, checkout, and admin pages.
- Audience inferred: online retail customers purchasing dry fruits.

## Brand personality & voice

- No explicit brand voice established yet.

## Visual design & UX direction

- No visual/UX context inferred yet.

## Decisions, constraints & rationale

- Project source was originally packed in a zip; it was extracted into the project root to enable running (Vite + React).
- Checkout uses Razorpay via a deployed serverless checkout function; it was redeployed after updates.

## Open questions & assumptions

- No `.bolt/prompt` global instructions present.
- Assumed admin pages are functional; their auth model is unverified.
- Razorpay configuration/credentials handling in the checkout function not yet reviewed.