# Gamer Place — Technical Architecture

Status: Architecture and implementation record (living document)  
Working branch: `v2-rebuild`  
Current scope: local frontend foundation, Supabase Auth wiring, six core tables with ownership-based RLS, and a local-only cloud preview. No live gameplay-data sync is enabled. The six-table schema and indexes have been applied to the approved Supabase project.

## 1. Product principles

1. **Free for everyone:** all product features are available after free registration. Donations are voluntary and never unlock gameplay, profile, or progression advantages.
2. **Simple surface, powerful system:** keep navigation clear; advanced features live behind focused screens and contextual help.
3. **Personal ownership:** each user manages their own game library, progress, private map markers, scans, goals, and history.
4. **Shared knowledge, separate progress:** approved game catalog data, guides, maps, news, and community content can be shared, while personal completion state remains private.
5. **Evidence before rewards:** scans and integrations can suggest changes. Uncertain changes require confirmation. XP and coins are issued only by validated, idempotent server-side events.
6. **No false Xbox promises:** direct Xbox integration is an optional provider, subject to Microsoft access, permission, and policy requirements. Importing screenshots/clips and manual tracking remain supported alternatives.

## 2. Recommended platform architecture

### Client
- TypeScript-based, component-driven web application.
- Installable Progressive Web App (PWA), responsive for phone, tablet, and desktop.
- Accessible controls, reduced-motion support, and user-controlled sounds/notifications.
- Feature modules with explicit boundaries rather than one large application file.

### Application and data services
- Supabase is the proposed platform for Authentication, PostgreSQL, Realtime, and Storage.
- Server-side functions handle privileged actions, scan processing, XP/coin awards, moderation, and AI tool execution.
- The browser must never contain a service-role or secret key.
- Row Level Security (RLS) is required for every exposed user-data table. Policies must enforce ownership and visibility, not merely require an authenticated session.
- Hosted Supabase changes beyond the already approved core tables, indexes and RLS require a separate plan and the user's explicit approval.

### External providers
- Xbox: optional integration adapter; enable only if a supported and permitted API path is available.
- Capture import: user-selected screenshots and clips from device storage or supported share/import flows.
- AI: server-mediated assistant with scoped tools and audit records.
- News and release calendar: curated sources with source URL, last checked date, and confidence/status.

## 3. Feature domains

| Domain | Responsibilities |
|---|---|
| Identity | Registration, login, sessions, onboarding, account settings |
| Player profile | Avatar, cover/background, bio, privacy, Xbox gamertag |
| Game catalog | Shared canonical games, platforms, editions, DLC metadata |
| My Games | User-owned library and per-user settings |
| Game hub | Story, achievements, collectibles, guides, map, stats |
| Progress | Missions, achievements, collectibles, completion state |
| Smart Sync | Import queue, scan jobs, evidence, deduplication, reconciliation |
| Progression | XP ledger, levels, prestige, titles, emblems, sounds |
| Rewards | Coins, challenges, cosmetic catalog, reward history |
| Maps | Shared community map and private personal map layers |
| Knowledge | Guides, tips, locations, comments, verification |
| Community | Friends, profiles, messages, groups, leaderboards |
| Safety | Reports, blocks, moderation queue, sanctions, appeals |
| Calendar and news | Release dates, DLC, patches, events, source tracking |
| AI assistant | Game help, search, progress proposals, permitted actions |
| Donations | Voluntary support flow, isolated from progression and permissions |
| Notifications | User-controlled push/in-app notifications |

## 4. Smart Sync — evidence and reconciliation pipeline

The scanner is designed for useful batch imports, not constant repeated scanning.

1. **Import:** user selects one or more screenshots or video clips.
2. **Deduplicate files:** compute a content fingerprint and avoid processing identical files again.
3. **Extract evidence:** OCR and sampled video frames identify visible game, achievement, score, progress, and timestamp information where available.
4. **Normalize:** map extracted text to canonical game and achievement records.
5. **Compare:** diff the new evidence against the user's current progress and previous evidence.
6. **Classify:** mark each proposed change as new, updated, unchanged, duplicate, or uncertain.
7. **Review:** present a single batch review. High-confidence changes may be prepared for one-tap confirmation; uncertain or conflicting changes require user review.
8. **Commit:** update progress and write provenance. Award XP only for eligible, confirmed events.
9. **Reconcile later:** a future official Xbox provider can compare its records with the same canonical progress model.

Every evidence record stores its source (Xbox provider, screenshot, video, or manual entry), import time, linked game, confidence, processing status, and review decision.

### Duplicate and reward protection
- Use stable provider achievement IDs where available; otherwise match canonical game + achievement identity.
- Keep a unique reward-event key so the same achievement cannot award XP or coins twice.
- A changed progress percentage updates the existing progress record; it does not create another achievement reward.
- Keep an append-only reward ledger for auditability.
- Never treat OCR text alone as proof of an invisible or unshown achievement.
- Allow users to correct false matches and preserve the correction history.

## 5. Progression and rewards

- XP, coins, levels, prestige, titles, emblems, and cosmetic unlocks are separate concepts.
- XP and coin balances are derived from a server-controlled ledger, not directly editable client values.
- MW2-era rank-up inspiration is expressed through original artwork, animation, and original sounds; do not copy protected game assets.
- Sound, animation, and motion intensity are user-configurable.
- Community contributions can earn rewards only after quality signals and anti-abuse checks.
- User-created goals can award rewards under clear one-time rules.
- Donations never provide XP, coins, rank, visibility boosts, or exclusive gameplay features.

## 6. Community knowledge quality

Every guide or map contribution includes author, creation/update date, game/version/platform scope, and a visible status:
- Unverified
- Under review
- Community confirmed
- Reported incorrect

Keep popularity ratings separate from correctness verification. Verification should consider independent confirmations, evidence, duplicate accounts, and reports. Moderators can review disputed or suspicious contributions. Preserve an edit history and allow corrections.

Shared map markers and private personal markers use separate visibility rules. Private markers are private by default; sharing requires an explicit user action.

## 7. AI assistant permissions

The assistant can search guides, explain missions, inspect the user's authorized progress, and propose updates. It must not silently change important user data.

Actions are separated into:
- **Read:** inspect permitted profile, library, progress, and guide data.
- **Suggest:** propose a mission completion, collectible, or progress update.
- **Confirm:** ask the user before committing uncertain or consequential changes.
- **Execute:** call a server-side action that validates ownership, evidence, and reward eligibility.

All assistant-driven changes are logged with the action, source, timestamp, and outcome. The assistant cannot grant itself permissions or directly write XP balances.

## 8. Privacy, security, and safety

- Private profile fields, private maps, messages, scans, and personal progress are protected by ownership-based access rules.
- Public profile fields are opt-in and independently configurable.
- Friends, messages, and group membership require explicit relationship checks.
- Block and report controls are available throughout community features.
- Moderator permissions are server-controlled and separated by role.
- Uploaded media has file-size/type limits, access controls, retention rules, and deletion controls.
- Never expose provider secrets or privileged database keys in the client.
- Use rate limits and abuse detection for scans, messages, ratings, and reward events.

## 9. Delivery sequence

### Phase 0 — Architecture and design system
- Confirm product architecture and navigation.
- Establish visual tokens, typography, spacing, responsive behavior, and accessibility rules.
- Replace the old single-purpose companion identity in the new app shell with Gamer Place.

### Phase 1 — App foundation
- PWA shell, navigation, onboarding tutorial, settings, empty states.
- Auth/profile screens wired to a local development adapter first.
- Clear loading, error, and offline states.

### Phase 2 — Personal gaming core
- Game catalog selection and personal library.
- Game hub, manual progress tracker, gaming history, personal goals.
- Private map layer and spoiler controls.

### Phase 3 — Progression
- XP/coin ledger model, levels, prestige, original emblems/titles, rank-up animation and sound settings.
- Challenges and reward shop for cosmetic items.

### Phase 4 — Smart Sync
- Batch screenshot import, OCR, video frame sampling, review queue, deduplication, reconciliation, provenance.
- Manual fallback and test fixtures before any live provider connection.

### Phase 5 — Shared knowledge and community
- Public guides, map contributions, verification signals, comments, friends, messages, groups, moderation.

### Phase 6 — Calendar, news, and AI
- Source-backed release calendar and news.
- AI assistant with scoped read/suggest/confirm/execute permissions.

### Phase 7 — Provider integrations and release
- Evaluate and, if permitted, implement Xbox integration.
- Security, privacy, accessibility, performance, backup/export, and cross-device tests.
- Production deployment only after explicit review.

## 10. First implementation milestone

Build a polished Gamer Place application shell and design system first. Keep the existing repository root and old app unchanged. Do not connect a hosted database, request Microsoft credentials, or claim live Xbox sync until the integration path has been verified and separately approved.


## 11. Current verified implementation boundary

- Supabase Auth client wiring is present, including registration, password login, confirmation resend, password reset and local sign-out. The real GitHub Pages email/redirect flow still requires a user-driven end-to-end test.
- The six core personal-data tables and ownership RLS are deployed. No local gameplay data has been uploaded.
- A local-only cloud preview and stable local-game-ID mapping exist. The preview does not call Supabase or write cloud rows.
- A conflict policy is documented in `SYNC_POLICY.md`. A live diff/merge engine and uploader are not implemented.
- XP and coin ledgers are read-only to browser clients. Trusted server-side reward issuance is not implemented.
- Account deletion Edge Function remains an undeployed draft. Its CORS now fails closed unless an exact `APP_ORIGIN` secret is configured. Deployment and deletion testing are still blocked pending review.
- The privacy notice remains a pre-release draft and must be completed against actual deployment settings and applicable legal requirements.
