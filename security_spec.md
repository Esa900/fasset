# Security Specification & Payload-First TDD

## 1. Data Invariants
1. **Store Config**: `store_config/main` is publicly readable for checkout display (`get`), never writable by non-admins. `trc20Address` must match a valid TRON address pattern (`^T[1-9A-HJ-NP-Za-km-z]{33}$`).
2. **Orders**: A verified signed-in user can only create orders for themselves (`buyerUid == request.auth.uid`) with `status == 'pending'`, empty `deliveredCodes`, and server timestamps (`request.time`). Buyers cannot read other users' orders, cannot modify `status` or `deliveredCodes`, and cannot mutate terminal orders (`delivered` / `rejected`). Only `isAdmin()` can fulfill or reject orders.
3. **Notifications**: A user can only read (`get`/`list`), mark read (`isRead`), or delete their own notifications (`recipientUid == request.auth.uid`). Buyers can only create an initial `order_submitted` notification with empty `couponCodes` atomically alongside an existing/created order (`existsAfter`). Only `isAdmin()` can create `coupon_delivered` notifications containing promo codes.
4. **Coupon Pool**: `/coupons/{couponId}` is strictly private to `isAdmin()`. Buyers can never list, get, or claim unused coupon codes directly.

## 2. Adversarial Payloads ("Dirty Dozen")
1. **Identity Spoofing (Order)**: Non-admin sets `buyerUid` to another user's UID -> Rejected (`buyerUid == request.auth.uid`).
2. **Self-Delivery Escalation (Order Create)**: Buyer creates order with `status: 'delivered'` and `deliveredCodes: ['FAKE-123']` -> Rejected (`status == 'pending'` and `deliveredCodes.size() == 0`).
3. **Ghost Field Injection (Order)**: Buyer sends `{ ..., isVerified: true }` -> Rejected (`hasOnly(...)`).
4. **Update-Gap State Tampering (Order)**: Buyer updates own order from `pending` to `delivered` -> Rejected (update restricted to `isAdmin()`).
5. **Email Spoof Admin Escalation**: User with admin email but `email_verified: false` attempts admin write -> Rejected (`email_verified == true` required).
6. **ID Poisoning**: Document ID > 128 chars or containing `$` / `.` -> Rejected (`isValidId()`).
7. **Orphaned Notification**: Buyer creates notification pointing to non-existent `orderId` -> Rejected (`existsAfter` / `getAfter` check).
8. **Coupon Injection in Notification**: Buyer creates `order_submitted` notification with `couponCodes: ['STEAL']` -> Rejected (`couponCodes.size() == 0` for non-admin).
9. **Blanket Order Scrape**: Signed-in buyer runs `list` on `/orders` without `buyerUid == uid` constraint -> Rejected (`allow list: if isAdmin() || (isSignedIn() && existing().buyerUid == request.auth.uid)`).
10. **Coupon Pool Read Leak**: Non-admin calls `get` or `list` on `/coupons` -> Rejected (`isAdmin()` only).
11. **Timestamp Forgery**: Buyer passes backdated `createdAt` instead of `serverTimestamp()` -> Rejected (`createdAt == request.time`).
12. **Admin Self-Assignment**: Non-admin tries writing `/admins/{uid}` -> Rejected (`isAdmin()` only).
