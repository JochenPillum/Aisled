# Security policy

Aisled is a small, AI-written project directed by JochenPillum. Security reports
are taken seriously and handled as described here.

## Supported versions

| Version | Supported |
|---|---|
<<<<<<< HEAD
| `main` branch and the latest published release (currently `1.05`) | Yes — fixes land here first |
=======
| `main` branch and the latest published release (currently `1.04-beta`) | Yes — fixes land here first |
>>>>>>> 9a1d9eaf888fb1214b41f4b11b8f58f5818efa96
| Older releases | No — please update to the latest release |

The Android app (`mobile/`) and the web app share the same source; a fix is
released for both together.

## Reporting a vulnerability

Please report vulnerabilities **privately** — do not open a public issue, pull
request or discussion for a suspected security problem.

1. Open the repository's **Security** tab on GitHub and choose
   **Report a vulnerability** (GitHub private vulnerability reporting). This
   opens a private advisory visible only to you and the maintainer.
2. If the **Report a vulnerability** button is not available, open a minimal
   public issue that only asks for a private channel — without any details
   about the problem.
3. Include what you can: affected version (web or Android), steps to
   reproduce, the impact you expect, and a suggested fix if you have one.

You should get an acknowledgement, a decision on whether the report is
accepted, and a note when a fix is released. There is no guaranteed response
time — this is a volunteer project.

## What is in scope

- The web app in `src/`, the static server `server.mjs`, the Docker image and
  the Android app in `mobile/`.
- Cloud sync (`src/lib/sync.ts`, `src/components/SyncDialog.tsx`): how storage
  credentials are kept on the device and how the sync file in the user's own
  WebDAV or S3-compatible storage is read and written. The sync file is **not
  encrypted by design** — anyone with access to the user's storage can read it.
  That is a documented property, not a vulnerability.
- Exposed credentials, injected script in the built site, or a way to make the
  app send data anywhere other than the storage the user configured.

Out of scope: missing hardening headers on someone else's hosting, findings
that only affect outdated browsers, and the sync file being readable in the
user's own storage.

## How automated checks fit in

- **Dependabot** (`.github/dependabot.yml`) watches the npm dependencies of the
  web app at the repository root and of the Android tooling in `mobile/`, and
  the GitHub Actions used by the workflows. GitHub raises Dependabot alerts for
  known advisories and opens pull requests for security updates.
- **`bun run audit`** (also available in `mobile/`) runs `bun audit` against
  the committed `bun.lock` files and lists known advisories.
- **CI** has a separate `audit` job (`.github/workflows/ci.yml`). The web app's
  dependency tree fails the build on any advisory; the Android build tooling
  fails on high and critical advisories, with lower-severity findings left to
  Dependabot alerts. Local development is unaffected — audits never run as part
  of `dev`, `build` or `test`.
- Dependency pull requests are reviewed and must pass the normal CI checks
  before they are merged. Vulnerabilities with a fix are released as a new
  version; what changed is listed in `CHANGELOG.md`.
