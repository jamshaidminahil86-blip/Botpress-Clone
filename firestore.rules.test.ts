/**
 * Security Rules Verification Spec (Dirty Dozen Payloads)
 * Maps each attack vector to the enforced Firestore rule guard.
 */

export const dirtyDozenAssertions = [
  { id: 1, name: 'Unauthenticated user read', path: '/users/user_1', expected: 'PERMISSION_DENIED' },
  { id: 2, name: 'Cross-user PII read', path: '/users/victim_uid', expected: 'PERMISSION_DENIED' },
  { id: 3, name: 'Blanket users collection list', path: '/users', expected: 'PERMISSION_DENIED' },
  { id: 4, name: 'Shadow field isAdmin injection', path: '/users/user_1', expected: 'PERMISSION_DENIED' },
  { id: 5, name: 'Immutable uid/createdAt mutation', path: '/users/user_1', expected: 'PERMISSION_DENIED' },
  { id: 6, name: 'Unverified email write', path: '/conversations/sess_1', expected: 'PERMISSION_DENIED' },
  { id: 7, name: 'OwnerId spoofing on session create', path: '/conversations/sess_1', expected: 'PERMISSION_DENIED' },
  { id: 8, name: 'ID poisoning > 128 chars', path: '/conversations/' + 'a'.repeat(130), expected: 'PERMISSION_DENIED' },
  { id: 9, name: 'Unbounded array > 10 items', path: '/conversations/sess_1', expected: 'PERMISSION_DENIED' },
  { id: 10, name: 'Orphaned message without parent session', path: '/conversations/missing/messages/m1', expected: 'PERMISSION_DENIED' },
  { id: 11, name: 'Cross-tenant message write', path: '/conversations/victim_sess/messages/m1', expected: 'PERMISSION_DENIED' },
  { id: 12, name: 'Client-forged createdAt timestamp', path: '/conversations/sess_1', expected: 'PERMISSION_DENIED' },
];
