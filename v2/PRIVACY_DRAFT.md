# Gamer Place — Privacy information (pre-release draft)

**Status:** Draft for review. This is not legal advice and is not a published privacy notice.

## Data stored in the current preview

The current Gamer Place v2 preview stores the following information in the browser on the device:
- Player profile details and optional profile image
- Game library entries, progress, objectives, achievements and notes
- Local activity history, settings and Smart Sync file metadata
- Locally created feedback entries

This preview does not currently upload these data to a Gamer Place backend or synchronize them across devices. Clearing browser/site data can remove local information. Use the local JSON backup before clearing site data or changing devices.

## Planned account service

Account registration, login, email confirmation, password reset and session handling are prepared for Supabase Auth. They are not active until the owner-approved Supabase project is configured.

The future service is intended to process account identifiers (such as email and user ID) and, after a separate reviewed migration, personal profile and gaming data. Access to personal records must be restricted by ownership-based Row Level Security. The browser must never receive a service-role key.

## Data sharing and providers

No Xbox account connection is currently active. No automatic Xbox playtime or achievement synchronization is claimed. No third-party analytics or advertising integration is described as active in this preview.

## Account deletion

A server-side account deletion function has been drafted but is not deployed. Before activation, the project owner must review all database foreign-key cascades, private Storage buckets, backup retention, and any legal retention requirements. Do not promise complete deletion until those checks pass.

## Contact

The project contact address currently shown in the app is aevrongaming@gmail.com. Confirm that this address is monitored and suitable for privacy requests before publishing this notice.

## Required before public launch

- Identify the legal entity/controller and jurisdiction.
- Confirm hosting region, processors, data categories, purposes, legal bases, retention and deletion behavior.
- Add a complete cookie/local-storage explanation and user rights/contact process.
- Review the notice with qualified privacy counsel.
- Publish only after the actual backend configuration matches these statements.
