# Security Specification — Direct Messaging (`messages` & `admins`)

## 1. Data Invariants
1. **Default Deny**: Every unmatched Firestore path is denied for both reads and writes.
2. **Strict Schema & No Shadow Fields**: Every document in `/messages/{messageId}` must contain *exactly* the 7 keys: `name`, `email`, `subject`, `message`, `status`, `createdAt`, `updatedAt`.
3. **Volumetric Bounds**:
   - `messageId`: `1..128` chars matching `^[a-zA-Z0-9_\-]+$`
   - `name`: string `1..100`
   - `email`: string `5..160` matching `^[^\s@]+@[^\s@]+\.[^\s@]+$`
   - `subject`: string `0..120`
   - `message`: string `5..2000`
4. **Initial State Lock**: Publicly created messages MUST enter with `status == 'unread'`, `createdAt == request.time`, and `updatedAt == request.time`.
5. **PII Isolation**: Visitor emails and message content can NEVER be read (`get`/`list`), updated, or deleted by unauthenticated users or non-admin authenticated users.
6. **Verified Admin Identity**: Admin access requires `request.auth != null`, `request.auth.token.email_verified == true`, and either `request.auth.token.email == 'prottoysarker55@gmail.com'` or an existing `/admins/{request.auth.uid}` document.
7. **Immutability & Action-Based Updates**: Admins may only toggle `status` (`'unread' | 'read'`) and advance `updatedAt == request.time`. `name`, `email`, `subject`, `message`, and `createdAt` are strictly immutable after creation.
8. **Out-of-Band Admin Roster**: `/admins/{adminId}` denies all client writes (`create`, `update`, `delete`) and `list` operations; only the matching authenticated user may `get` their own admin record.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Shadow Field Injection (Create)**: `{ name, email, subject, message, status: 'unread', createdAt: now, updatedAt: now, isAdmin: true }` → **DENY**
2. **State Shortcutting (Create as Read)**: `{ name, email, subject, message, status: 'read', createdAt: now, updatedAt: now }` → **DENY**
3. **Timestamp Spoofing (Create)**: `{ name, email, subject, message, status: 'unread', createdAt: '2020-01-01', updatedAt: now }` → **DENY**
4. **Resource Poisoning (Oversized Message)**: `message` of length `2500` chars → **DENY**
5. **ID Poisoning**: Document ID containing spaces, slashes, or `150` chars → **DENY**
6. **Invalid Email Format**: `email: 'not-an-email'` → **DENY**
7. **PII Read Leak (Anonymous)**: Unauthenticated `get` / `list` on `/messages` → **DENY**
8. **PII Read Leak (Non-Admin User)**: Signed-in user `someone@example.com` calling `get` / `list` on `/messages` → **DENY**
9. **Email Spoofing Attack**: Signed-in user with `email: 'prottoysarker55@gmail.com'` and `email_verified: false` reading `/messages` → **DENY**
10. **Immortal Field Tampering (Update)**: Admin attempting to modify `message` or `createdAt` during status toggle → **DENY**
11. **Value Poisoning (Update)**: Admin updating `status` to `'archived'` or boolean `true` → **DENY**
12. **Self-Assigned Admin Escalation**: User attempting `create` on `/admins/{theirUid}` → **DENY**
