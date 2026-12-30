# Gamer Place — Privacy information (pre-release draft)

**Status:** Draft for review. This is not legal advice and is not a published privacy notice.

## Data stored in the current preview

The current Gamer Place v2 preview continues to store the following gameplay and profile information in the browser on the device:
- Player profile details and optional profile image
- Game library entries, progress, objectives, achievements and notes
- Local activity history, settings and Smart Sync file metadata
- Locally created feedback entries

These local gameplay and profile data are not currently uploaded to the Gamer Place database or synchronized across devices. A Supabase project has been configured with six personal-data tables and ownership-based Row Level Security, but the app's local data is not yet mapped or synced to those tables. The app contains the public Supabase project URL and publishable key; no service-role key is shipped to the browser. Clearing browser/site data can remove local information. Use the local JSON backup before clearing site data or changing devices.

## Planned account service

Account registration, login, email confirmation, password reset and session handling are implemented in the app using Supabase Auth. The public project URL and publishable key are configured. The actual sign-in and redirect flow has not yet been verified against the published GitHub Pages URL, and the hosted Auth redirect allowlist and email settings still require review.

The future service is intended to process account identifiers (such as email and user ID) and, after a separate reviewed migration, personal profile and gaming data. Access to personal records must be restricted by ownership-based Row Level Security. The browser must never receive a service-role key.

## Data sharing and providers

No Xbox account connection is currently active. No automatic Xbox playtime or achievement synchronization is claimed. No third-party analytics or advertising integration is described as active in this preview.

## Account deletion

A server-side account deletion function has been drafted but is not deployed, and the delete-account control is hidden in the app. Before activation, the project owner must review all database foreign-key cascades, private Storage buckets, backup retention, and any legal retention requirements. Do not promise complete deletion until those checks pass.

## Contact

The project contact address currently shown in the app is aevrongaming@gmail.com. Confirm that this address is monitored and suitable for privacy requests before publishing this notice.

## Required before public launch

- Identify the legal entity/controller and jurisdiction.
- Confirm hosting region, processors, data categories, purposes, legal bases, retention and deletion behavior.
- Add a complete cookie/local-storage explanation and user rights/contact process.
- Review the notice with qualified privacy counsel.
- Verify the GitHub Pages Auth redirect flow and all Auth email settings.
- Design and test data mapping, backup, conflict handling and synchronization before uploading local gameplay data.
- Publish only after the actual backend configuration matches these statements.
