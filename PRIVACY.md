# Privacy and retained records

You can use the roadmap, editor and quizzes without an account. Your theme and editor preferences stay in this browser.

## Accounts

When the community service is available, the site checks for a session and loads the public discussion on exercise pages. Sign in with a username and password to post or report a comment. Better Auth stores your username, password hash and session records in Cloudflare D1. A browser cookie keeps you signed in. The service uses an internal address ending in `@accounts.invalid`. It doesn’t collect an email address or offer email resets.

Existing OSER accounts and exercise discussions carry over. Progress, ratings and bookmarks saved by the earlier site stay private and separate from your Workshop progress.

## Workshop and Daily Review

Your compiler and language tools run in the browser. The Workshop saves your notes, completion marks, recent exercises, place in the roadmap, selected goal, quiz review records, code, program arguments, input and project files. While signed out, this work stays in this browser profile. On sign-in, you can choose to copy guest work into your account. This leaves the original guest copy on this device.

While signed in, the IDE automatically saves these items to your private account in Cloudflare D1 and keeps a local cache in IndexedDB. Scratch examples stay temporary. Keep secrets and sensitive data out of your projects. Signing out switches back to guest storage. Anyone who can inspect the browser profile may still access cached data. Clear site data on shared devices after confirming your work has synced.

PDFs you add to the reader, page adjustments and reading positions stay in this browser profile. They are never uploaded to OSER. Remove a book in the reader or clear site data to remove your local copy.

The staging preview uses a separate test database. Accounts and work on staging do not transfer to oser.cc.

## Site analytics

On oser.cc, [Cloudflare Web Analytics](https://developers.cloudflare.com/web-analytics/data-metrics/dimensions/) helps us see which pages people visit, which sites send visitors here and how quickly pages load. The browser reports the page path, available referrer and performance measurements. We do not send your username, code, notes or PDFs as analytics events. If your browser blocks the analytics script, you can still use the Workshop.

## Public comments

Anyone can read your comments, username and posting time. Leave out private information and credentials. You can delete your own comments. Use **Report** to flag a comment for review. Reports stay private and include the reporting account, comment ID and time. Moderators can remove comments.

## Controls

Use **Account** to sign out, change your password or delete your account. Changing your password signs out other sessions. Account deletion requires your password and removes your account, sessions, comments, reports, synced IDE records and any retained study data from the live database. Clearing browser data removes local preferences and guest records but leaves your account intact.

Cloudflare processes requests, including IP addresses, for delivery, abuse prevention and rate limiting. Operational logs and backups may persist for their normal retention periods. GitHub handles contributions, issues and discussions separately.

For a private request about an account or a data exposure, use [private reporting](https://github.com/sampsn/oser/blob/main/SECURITY.md). Do not post credentials, cookies or personal records in an issue.
