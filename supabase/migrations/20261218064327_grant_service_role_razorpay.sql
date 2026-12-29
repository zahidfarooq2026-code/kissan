/*
# Grants for the razorpay-checkout edge function

1. Purpose
- The razorpay-checkout edge function calls Supabase with the service role key.
- service_role bypasses RLS but NOT table grants, so every table the function
  touches (orders, payments) needs explicit privileges.

2. Security
- Grants only the operations the function performs:
  - orders: SELECT, UPDATE (status/payment fields)
  - payments: SELECT, INSERT, UPDATE
- No changes to RLS policies; anon/authenticated access is unchanged.
*/

GRANT SELECT, UPDATE ON public.orders TO service_role;
GRANT SELECT, INSERT, UPDATE ON public.payments TO service_role;
