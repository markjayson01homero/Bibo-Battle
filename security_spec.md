# Security Specification — Bibo Arena

## 1. Data Invariants
1. **User Profile Privacy**: `/users/{userId}` is strictly owned by `request.auth.uid == userId`. No other user may read, list, create, update, or delete another user's save document.
2. **Public Leaderboard Integrity**: `/ladder/{userId}` contains no PII (only trainer name, trophies, wins, losses, and UID). Any signed-in user may query entries where `tro >= 0`, but only `request.auth.uid == userId` with a verified email may create or update their own entry.
3. **Matchmaking Queue Integrity**: `/queue/{userId}` contains only active `st == 'wait'` team snapshots (3 Bibos, 3 formation positions). Any signed-in user may query `st == 'wait'` entries, while only `request.auth.uid == userId` may write or delete their own queue entry.
4. **Immutability & Timestamps**: `uid` and `createdAt` are immutable after creation. All `createdAt`/`updatedAt` fields must equal `request.time`.
5. **Bounded Payloads**: All strings have explicit `.size()` bounds; `own` is bounded to `<= 60`; `selectedTeam` `<= 3`; `formationPos` `== 3`; `queue.team` `== 3`; `queue.pos` `== 3`.

## 2. Dirty Dozen Adversarial Payloads
1. Unauthenticated read of `/users/alice`. -> `PERMISSION_DENIED`
2. Authenticated user Bob reading `/users/alice`. -> `PERMISSION_DENIED`
3. Authenticated user Bob listing `/users`. -> `PERMISSION_DENIED`
4. Shadow field injection (`isAdmin: true`) on `/users/{uid}` create or update. -> `PERMISSION_DENIED`
5. Identity spoofing (`uid: "alice"`) inside `/users/bob` payload. -> `PERMISSION_DENIED`
6. Unverified email user writing to `/users/{uid}`, `/ladder/{uid}`, or `/queue/{uid}`. -> `PERMISSION_DENIED`
7. Client-forged `createdAt` or `updatedAt` timestamp not equal to `request.time`. -> `PERMISSION_DENIED`
8. Mutating `createdAt` or `uid` during `/users/{uid}` update. -> `PERMISSION_DENIED`
9. Oversized `own` array (> 60 Bibos) or oversized `displayName` (> 24 chars). -> `PERMISSION_DENIED`
10. Overwriting another user's `/ladder/alice` or `/queue/alice` record. -> `PERMISSION_DENIED`
11. Poisoned document ID (`../../bad` or >128 chars) on `/users/{id}`. -> `PERMISSION_DENIED`
12. Querying `/queue` without enforcing `st == 'wait'` or writing `st: 'finished'` to `/queue`. -> `PERMISSION_DENIED`
