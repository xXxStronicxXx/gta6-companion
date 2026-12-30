# Gamer Place — Sync and conflict policy

**Status:** Design contract. No live synchronization is enabled by this document.

## Safety defaults
- Local browser data remains the user's working copy until the user explicitly starts a future sync.
- A preview is read-only with respect to Supabase. Creating stable local-to-cloud game IDs is a local metadata write and is included in the user's JSON backup.
- No automatic first upload, overwrite, deletion, or merge is permitted.
- A sync operation must show the account, device, record counts, and proposed changes before the user confirms it.
- A failed or interrupted sync must be retryable without duplicating progress or reward events.

## Conflict handling
1. **New local record, no cloud record:** propose creating it; never upload before confirmation.
2. **New cloud record, no local record:** show it as cloud-only; do not silently insert it into the local library.
3. **Same record, identical content:** mark unchanged and do nothing.
4. **Same record, different content:** mark conflict and require review. Do not use the newest timestamp as an automatic winner; device clocks and offline edits are not authoritative.
5. **Progress and achievements:** present each changed item with local and cloud values. A completed state must never be downgraded automatically. A user may explicitly choose the desired value.
6. **Notes and profile fields:** preserve both versions in the review UI; the user chooses the version to keep. Never concatenate text automatically.
7. **History:** append only after stable event deduplication. Never delete or rewrite historical events during normal sync.
8. **XP and coins:** never sync client-calculated balances or write directly to the ledgers. Only a trusted server action may validate and append eligible, idempotent reward events.
9. **Deletes:** no automatic cloud or local deletion. Deletion needs a separate explicit confirmation and a recoverable backup/export path.

## Technical requirements before a live sync
- Validate the authenticated user server-side and enforce RLS on every request.
- Use stable UUID mappings for local game IDs; do not regenerate existing mappings.
- Use unique constraints/upserts for idempotent progress and history writes.
- Fetch cloud state and build a complete diff before any write.
- Apply confirmed changes in bounded batches; report partial failures precisely.
- Keep an audit record of sync time, direction, counts, and result without logging secrets or unnecessary personal content.
- Test account switching, expired sessions, offline retry, duplicate events, partial failure, and restore from backup.

## Current implementation boundary
The app currently prepares a local preview only. It does not upload data, compare against cloud rows, or perform a merge. These rules must be implemented and tested before enabling any upload button.
