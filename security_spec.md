# Security Specification — Shree Sai Animal Feed & Fodder Company

## 1. Data Invariants
1. **Default Deny**: All unspecified Firestore paths are denied for read and write.
2. **Public Catalog, Admin-Only Mutations**: `/stockItems/{stockItemId}` and `/siteProfile/owner` are publicly readable for storefront visitors, while create/update/delete operations strictly require a verified admin (`isAdmin()`).
3. **PII Isolation**: `/enquiries/{enquiryId}` contains customer names, phone numbers, cities, and messages. Only verified admins may `get`, `list`, `update`, or `delete` enquiries; visitors may only `create` an enquiry with `status == 'new'`.
4. **Verified Identity**: Every admin check requires `request.auth != null && request.auth.token.email_verified == true`.
5. **Temporal Integrity**: `createdAt` and `updatedAt` must equal `request.time` on creation; `createdAt` is immutable on update and `updatedAt` must equal `request.time`.
6. **Path & Size Hardening**: Every single-document target validates `isValidId()` (`^[a-zA-Z0-9_\-]+$`, `<= 128` chars), and every string enforces explicit `.size()` bounds.

## 2. The "Dirty Dozen" Attack Payloads
1. **Shadow Field Injection on Stock Create**: Admin or user sends extra `isFeatured: true` key to `/stockItems/item1` -> MUST return `PERMISSION_DENIED`.
2. **Email Spoofing (Unverified Admin Email)**: Token has `email: "shreesaianimalfeed123@gmail.com"` with `email_verified: false` -> MUST return `PERMISSION_DENIED`.
3. **Non-Admin Stock Mutation**: Signed-in verified non-admin user tries to create/update/delete `/stockItems/soya-husk` -> MUST return `PERMISSION_DENIED`.
4. **ID Poisoning**: Creating `/stockItems/../../bad$id` or 200-char ID -> MUST return `PERMISSION_DENIED`.
5. **Client Timestamp Forgery**: Creating `/enquiries/enq1` with a past `createdAt` instead of `request.time` -> MUST return `PERMISSION_DENIED`.
6. **Status Shortcutting on Enquiry Create**: Visitor creates `/enquiries/enq2` with `status: "closed"` instead of `"new"` -> MUST return `PERMISSION_DENIED`.
7. **PII Leak (Non-Admin Enquiry Get/List)**: Signed-in non-admin tries `get` or `list` on `/enquiries` -> MUST return `PERMISSION_DENIED`.
8. **Value Poisoning on Stock Update**: Admin tries updating `available` to a string `"yes"` or `nameEn` to 300 chars -> MUST return `PERMISSION_DENIED`.
9. **Immutable Field Tampering**: Admin tries mutating `createdAt` during an update on `/stockItems/soya-husk` -> MUST return `PERMISSION_DENIED`.
10. **Self-Assigned Admin Role**: Non-admin user tries writing `/admins/{ownUid}` -> MUST return `PERMISSION_DENIED`.
11. **Arbitrary SiteProfile Document**: Admin tries writing `/siteProfile/otherDoc` instead of `/siteProfile/owner` -> MUST return `PERMISSION_DENIED`.
12. **Oversized Message / Phone Injection**: Visitor sends invalid phone characters `"<script>"` or 5000-char message to `/enquiries/enq3` -> MUST return `PERMISSION_DENIED`.
