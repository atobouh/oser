# What the roadmap stores

You can read the roadmap, answer questions and use daily review without an account.

**Guest study.** Exercise completion, bookmarks, question ratings and your daily goal stay in browser storage for this site. Theme and selected path are device preferences. Clearing the site’s browser data removes local records. Signing in keeps guest data separate. Importing copies guest completion, bookmarks and ratings to the account and preserves existing account ratings.

**Moving to oser.cc.** The previous workers.dev site and [oser.cc](https://oser.cc/) use the same account database. Each host has separate browser storage and sign-in sessions. To bring guest progress across, sign in on the previous site, import that browser’s guest progress and wait for the synced status. Sign in with the same account on oser.cc.

**Accounts.** The service uses Better Auth on Cloudflare Workers and D1. It stores your username, a password hash, session information and synced study data. A reserved internal address satisfies the authentication library’s account format. We do not ask for or send email. There is no forgotten-password recovery. Save your password and sign out on shared computers.

**Questions.** Written practice answers remain in the open page. Synced history contains question identifiers, review days, intervals, difficulty ratings and counts. It excludes the text you type into answer boxes.

**Community.** Comments are public with a username and time. Reports are visible to maintainers. Never post credentials, private data or details you would not want others to copy. GitHub discussions and issues are separate from your roadmap account.

**Infrastructure.** Cloudflare processes network requests including IP addresses for delivery, abuse protection and rate limiting. The Worker uses sampled operational logs. The application does not intentionally log passwords, comment bodies or written practice answers.

**Controls.** You can change your password, remove your own comments and delete your account from the account menu. Deletion removes associated sessions, study data, comments and reports from the live database. Infrastructure logs and backups may persist for their normal retention periods. Deleting an account leaves the browser’s separate guest data intact.

Report accidental public data exposure through the [private channel](SECURITY.md).
