/**
 * Security Rules Specification & Dirty Dozen Verification Suite
 * Covers the 12 adversarial payloads defined in security_spec.md.
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  collection: string;
  docId: string;
  operation: 'create' | 'update' | 'delete' | 'get' | 'list';
  auth: { uid: string; email: string; email_verified: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
  blockingRule: string;
}

export const DIRTY_DOZEN_CASES: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Shadow Field Injection on Stock Create',
    collection: 'stockItems',
    docId: 'soya-husk',
    operation: 'create',
    auth: { uid: 'admin1', email: 'shreesaianimalfeed123@gmail.com', email_verified: true },
    payload: { order: 1, nameEn: 'Soybean Husk', nameMr: 'सोयाबीन भुसा', isFeatured: true },
    expected: 'PERMISSION_DENIED',
    blockingRule: 'isValidStockItem -> data.keys().hasOnly(...)',
  },
  {
    id: 2,
    name: 'Email Spoofing (Unverified Admin Email)',
    collection: 'stockItems',
    docId: 'soya-husk',
    operation: 'delete',
    auth: { uid: 'spoof1', email: 'shreesaianimalfeed123@gmail.com', email_verified: false },
    expected: 'PERMISSION_DENIED',
    blockingRule: 'isVerifiedUser -> request.auth.token.email_verified == true',
  },
  {
    id: 3,
    name: 'Non-Admin Stock Mutation',
    collection: 'stockItems',
    docId: 'soya-husk',
    operation: 'update',
    auth: { uid: 'visitor1', email: 'visitor@example.com', email_verified: true },
    payload: { quantityEn: '999 Tonnes' },
    expected: 'PERMISSION_DENIED',
    blockingRule: 'isAdmin()',
  },
  {
    id: 4,
    name: 'ID Poisoning on Stock Create',
    collection: 'stockItems',
    docId: 'bad$id/../hack',
    operation: 'create',
    auth: { uid: 'admin1', email: 'sameer.thasal31dec@gmail.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
    blockingRule: 'isValidId(stockItemId)',
  },
  {
    id: 5,
    name: 'Client Timestamp Forgery on Enquiry Create',
    collection: 'enquiries',
    docId: 'enq-forged',
    operation: 'create',
    auth: null,
    payload: { customerName: 'Test Dairy', phone: '9876543210', status: 'new', createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
    blockingRule: 'incoming().createdAt == request.time',
  },
  {
    id: 6,
    name: 'Status Shortcutting on Enquiry Create',
    collection: 'enquiries',
    docId: 'enq-shortcut',
    operation: 'create',
    auth: null,
    payload: { customerName: 'Test Dairy', phone: '9876543210', status: 'closed' },
    expected: 'PERMISSION_DENIED',
    blockingRule: "incoming().status == 'new'",
  },
  {
    id: 7,
    name: 'PII Leak (Non-Admin Enquiry Read/List)',
    collection: 'enquiries',
    docId: 'enq-1',
    operation: 'list',
    auth: { uid: 'visitor1', email: 'visitor@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
    blockingRule: 'allow list: if isSignedIn() && isAdmin()',
  },
  {
    id: 8,
    name: 'Value Poisoning on Stock Update',
    collection: 'stockItems',
    docId: 'soya-husk',
    operation: 'update',
    auth: { uid: 'admin1', email: 'thasalsameer4@gmail.com', email_verified: true },
    payload: { available: 'yes' },
    expected: 'PERMISSION_DENIED',
    blockingRule: 'isValidStockItem -> data.available is bool',
  },
  {
    id: 9,
    name: 'Immutable createdAt Tampering',
    collection: 'stockItems',
    docId: 'soya-husk',
    operation: 'update',
    auth: { uid: 'admin1', email: 'sameer.thasal31dec@gmail.com', email_verified: true },
    payload: { createdAt: 'mutated' },
    expected: 'PERMISSION_DENIED',
    blockingRule: 'incoming().createdAt == existing().createdAt',
  },
  {
    id: 10,
    name: 'Self-Assigned Admin Role Escalation',
    collection: 'admins',
    docId: 'attacker1',
    operation: 'create',
    auth: { uid: 'attacker1', email: 'attacker@example.com', email_verified: true },
    payload: { email: 'attacker@example.com', addedBy: 'attacker1' },
    expected: 'PERMISSION_DENIED',
    blockingRule: 'allow create: if ... && isAdmin()',
  },
  {
    id: 11,
    name: 'Arbitrary SiteProfile Document Write',
    collection: 'siteProfile',
    docId: 'fake-doc',
    operation: 'create',
    auth: { uid: 'admin1', email: 'sameer.thasal31dec@gmail.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
    blockingRule: "profileId == 'owner'",
  },
  {
    id: 12,
    name: 'Oversized / Invalid Phone Injection on Enquiry',
    collection: 'enquiries',
    docId: 'enq-xss',
    operation: 'create',
    auth: null,
    payload: { customerName: 'Farm', phone: '<script>alert(1)</script>', message: 'x'.repeat(2000) },
    expected: 'PERMISSION_DENIED',
    blockingRule: "data.phone.matches('^[0-9+\\\\-\\\\s]+$') && data.message.size() <= 1000",
  },
];
