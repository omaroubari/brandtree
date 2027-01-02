# Brandtree acquisition and handoffs

## Baseline before tracking

Use 30 complete UTC days, December 3, 2026 through January 1, 2027 inclusive.
The [public npm download series](https://api.npmjs.org/downloads/range/2026-12-03:2027-01-01/brandtree)
contains 30 daily totals adding up to **2,046 downloads**. Both repeat installs
and automation can contribute. Downloads carry no reliable visitor attribution.

AI sessions, Quickstart sessions, successful command copies, handoff sessions,
booking clicks and confirmed bookings are **unknown** for this period. The site
had no configured funnel and historical analytics and booking records were
unavailable for verification. Leave missing values blank. Do not backfill them
from downloads. The CLI does not report successful installations.

## Private dashboard

Configure `BRANDTREE_POSTHOG_KEY` (public project token) and
`BRANDTREE_POSTHOG_HOST` (project ingestion origin) only on the docs build
after reviewing consent and retention requirements. Never use a personal API
key. Record the first enabled deployment in the private dashboard. Keep test
traffic, personal details and exported results out of Git.

1. Filter to the production host `brandtree.dev`. Use UTC and complete days.
   Save a trend for `brandtree_visit` grouped by `ai_source`. Count distinct
   `$session_id` values over the whole window. For the AI total, exclude
   `unattributed` and deduplicate across the remaining sources before counting.
   Summing daily or provider counts can count a returning session twice.
2. Save a same-session funnel from `brandtree_visit` with `page` equal to
   `/docs/quickstart` to `install_command_copied`. A successful clipboard
   action cannot establish that someone ran the command or finished setup.
3. Separately, filter visits to `/handoff` and measure sessions that proceed
   to `handoff_booking_clicked`. Keep raw click volume separate from sessions.
   Run both funnels for all traffic and for AI-attributed entry sessions.
4. Record confirmed bookings from the calendar separately. Count each confirmed
   project call once by booking ID, exclude cancelled or pending requests and
   reconcile reschedules with the original. Use the booking creation date,
   not the scheduled call date. Match neither names nor emails to browsing data.
   Keep npm downloads on a separate chart.

For the next comparison, save the same measures for an equal window after
launch. Flag partial coverage when tracking started mid-window.

## Attribution and intake

A recognized `utm_source` takes precedence over the referring domain. For
example, a ChatGPT referral tagged `openai` counts once as `chatgpt`.
Other groups are `claude`, `perplexity`, `gemini` and `copilot`.
Apps, copied links, privacy settings and blockers can hide traffic. Tags can be
copied or spoofed. Unattributed visits may still come from an assistant.

On the Cal.com project call, add an optional booking question, “How did you
hear about Brandtree?” Offer AI assistant, search engine, recommendation,
social media, other and prefer not to say. If someone chooses AI assistant,
ask “Which assistant, if you remember?” Keep this answer optional. Report
self-reported AI bookings as a subset of confirmed bookings. They may overlap
with browser referrals and should never be added to them.

To verify privately, use a test calendar. Open a tagged handoff link, follow
the booking button and abandon checkout. Expect one click and zero bookings.
Then complete a test booking with AI assistant selected and verify one confirmed
record. Repeat without answering the question to ensure it is optional.

## Local smoke check

Build with a dummy token and a loopback ingestion host in an isolated browser.
Block external requests and inspect the queued `capture` calls before the SDK
loads. Use a fresh tab without an opener for each entry scenario.

| Action                                              | Expected result               |
| --------------------------------------------------- | ----------------------------- |
| Open Quickstart directly                            | One unattributed visit        |
| Arrive from `chatgpt.com` with `?utm_source=openai` | One ChatGPT visit             |
| Arrive from `fakechatgpt.com`                       | One unattributed visit        |
| Copy the scaffold command, then a dev command       | One install-command copy      |
| Deny clipboard access and retry                     | No additional copy event      |
| Follow a booking link with navigation intercepted   | One click and no confirmation |

Attribution persists in the tab until 30 minutes pass between tracked events
or a new external source or campaign replaces it. Blocking session storage
can lose attribution between documents. Repeat the clipboard check after
Blume upgrades because it relies on the copy button's success label.
