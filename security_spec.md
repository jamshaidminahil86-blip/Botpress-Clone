# Firestore Security Specification

## 1. Data Invariants
1. **User Profile Ownership & PII Isolation**: A `/users/{userId}` document may only be read, created, or updated by the verified authenticated user whose `uid` equals `{userId}` and `data.uid`. No user may list `/users` or overwrite `uid` or `createdAt`.
2. **Agent Session Ownership**: A `/conversations/{sessionId}` document must have `ownerId == request.auth.uid`, valid `agentType`, bounded `connectedIntegrations` (`<= 10`), and immutable `sessionId`, `ownerId`, and `createdAt`.
3. **Master Gate on Messages**: Every `/conversations/{sessionId}/messages/{messageId}` write and read verifies via `get(/databases/$(database)/documents/conversations/$(sessionId))` that the parent session exists and `parent.data.ownerId == request.auth.uid`.
4. **Temporal & Key Integrity**: All `createdAt` and `updatedAt` timestamps must equal `request.time`; all documents enforce `keys().hasAll(...)` and `keys().hasOnly(...)` on create, and `affectedKeys().hasOnly(...)` on update.

## 2. Dirty Dozen Attack Payloads
1. Unauthenticated read of `/users/user_1` -> DENIED
2. Cross-user read of `/users/victim_uid` as `attacker_uid` -> DENIED
3. Blanket `list` query on `/users` -> DENIED
4. Shadow field injection `{ uid, email, displayName, plan, isAdmin: true, createdAt, updatedAt }` on `/users/{uid}` -> DENIED
5. Role/plan spoofing on `/users/{uid}` update changing `uid` or `createdAt` -> DENIED
6. Unverified email spoof (`email_verified: false`) writing to `/conversations/sess_1` -> DENIED
7. Identity spoofing creating `/conversations/sess_1` with `ownerId: "other_user"` -> DENIED
8. Resource poisoning with oversized `sessionId` (> 128 chars) or invalid regex chars -> DENIED
9. Unbounded array injection (`connectedIntegrations` with 15 items) -> DENIED
10. Orphaned message creation under non-existent `/conversations/missing_sess/messages/msg_1` -> DENIED
11. Cross-tenant message injection under another user's `/conversations/victim_sess/messages/msg_1` -> DENIED
12. Client-forged timestamp (`createdAt: new Date(0)`) instead of `request.time` -> DENIED
