---
name: reconnect
description: Maintain a contact-reconnection list — import phone contacts (vCard), track LinkedIn profile links, set a reconnection frequency per contact, and surface who's overdue for a call. Use when the user imports contacts, asks who to call, sets/changes a reconnect frequency, logs a call, or when running the scheduled reconnect check.
---

# Reconnect — Stay in Touch with Your Contacts

Helps the user renew contact with people in their address book instead of losing touch. All data lives in the group workspace, in `reconnect/contacts.json` — a plain JSON array, no external services involved.

## Data file: `reconnect/contacts.json`

Create the `reconnect/` directory and `contacts.json` (`[]`) the first time they're needed. Each contact is an object:

```json
{
  "id": "marie-dupont",
  "name": "Marie Dupont",
  "phone": "+33 6 12 34 56 78",
  "email": "marie.dupont@example.com",
  "linkedin_url": "https://www.linkedin.com/in/mariedupont",
  "tags": ["famille"],
  "frequency_days": 30,
  "last_contact": "2026-06-01",
  "notes": ""
}
```

- `id`: a stable slug derived from the name (lowercase, hyphens). Used to reference a contact in follow-up commands.
- `frequency_days`: how often the user wants to be reminded to reach out. If the user doesn't specify one when adding a contact, ask, or default by tag (e.g. "famille"/"proches" → 30, "amis" → 90, "réseau"/"pro" → 180) and tell them what you picked.
- `last_contact`: ISO date (`YYYY-MM-DD`) of the last known contact. Default to today when a contact is first added, unless the user says otherwise.
- `linkedin_url`, `email`, `notes`, `tags`: optional, omit or leave empty if unknown.

Always read the whole file, modify in memory, and write the whole file back — it's small enough that this is simpler and safer than partial edits.

## Operation: import a vCard (.vcf)

The user's phone contacts arrive as a `.vcf` file (the universal export format on iOS, Android, Google Contacts, Outlook). When the user sends or points to one:

1. Locate the file (check `attachments/` in the group workspace, or the path the user gave you).
2. Parse it with the bundled script — do not hand-parse vCard text yourself, it can contain base64 photo blobs and folded lines that are easy to mis-read:
   ```bash
   node /home/node/.claude/skills/reconnect/parse-vcf.cjs <path-to-file.vcf>
   ```
   This prints a JSON array of `{ name, phones, emails }`.
3. Merge into `reconnect/contacts.json`: for each parsed entry, check if a contact with the same name (or phone/email) already exists — update it in place rather than duplicating. For genuinely new contacts, don't add all of them silently: summarize how many were found and ask the user which ones they actually want to track for reconnection (most address books have far more entries than anyone wants call reminders for). Add only the ones they confirm, asking for a frequency per contact or group of contacts (see defaults above).

## Operation: add or edit a contact manually

The user can also just describe a contact in chat ("ajoute Paul Martin, je veux l'appeler tous les 2 mois"). Parse the details from the message, ask for anything essential that's missing (at minimum a name and a frequency), and write it to `contacts.json`.

## Operation: set/change frequency

Update `frequency_days` for the matching contact(s) (match by name or `id`; ask for clarification if ambiguous). Confirm the change in plain language ("Paul → tous les 60 jours").

## Operation: log a call / mark as contacted

When the user says they called, texted, or saw someone ("j'ai appelé Paul", "vu Marie hier"), update that contact's `last_contact` to today (or the date they mention). Confirm briefly.

## Operation: who's overdue

Compute, for each contact, `days_since = today - last_contact`. A contact is overdue when `days_since >= frequency_days`. When asked "qui dois-je appeler ?" or similar, list overdue contacts sorted by most overdue first, with how long it's been and their LinkedIn link if present.

## Operation: scheduled reconnect check

A scheduled task periodically asks you to run this check unattended (no user message to react to). When invoked this way:

1. Read `reconnect/contacts.json`. If it doesn't exist or is empty, do nothing — don't send a message about an empty list.
2. Compute overdue contacts as above.
3. If none are overdue, do nothing (skip silently — don't message the user just to say there's nothing to do).
4. Otherwise, send one friendly message via `mcp__nanoclaw__send_message` suggesting 2-3 of the most-overdue contacts to reach out to this week, e.g.:
   > 📞 Ça fait un moment ! Tu pourrais renouer avec :
   > • **Marie Dupont** — pas de contact depuis 45 jours (objectif: 30j) · [LinkedIn](https://...)
   > • **Paul Martin** — pas de contact depuis 70 jours (objectif: 60j)
5. Do not mark them as contacted automatically — only the user telling you they reached out updates `last_contact`.

## Notes on LinkedIn

There is no LinkedIn API integration here — LinkedIn does not grant third-party apps access to a user's connection list without a partner agreement. `linkedin_url` is just a manual field the user can set per contact so the reminder message can link straight to their profile. If the user wants to bulk-import LinkedIn connections, they can export their official connections CSV (LinkedIn → Settings → Data Privacy → Get a copy of your data) and send it — treat it like the vCard case: parse the CSV columns (`First Name`, `Last Name`, `URL`, `Email Address`, `Company`, `Position`) and merge the same way, asking which ones to track before adding.
