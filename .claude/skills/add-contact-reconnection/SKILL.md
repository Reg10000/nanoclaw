---
name: add-contact-reconnection
description: Set up a contact-reconnection assistant — import phone contacts (vCard), attach optional LinkedIn profile links, set a reconnection frequency per contact, and get periodic reminders in chat about who to call. Use when the user wants to renew contact with people in their address book and not lose touch. Triggers on "renouer contact", "carnet d'adresses", "reconnection app", "contact reconnection", "call reminders".
---

# Add Contact Reconnection

Sets up a reconnect assistant: the agent keeps a list of contacts (from a phone address book export, plus optional LinkedIn links) and periodically nudges the user, in chat, about people they haven't reached out to in a while.

## How it works

There's no separate mobile app and no LinkedIn API integration — NanoClaw is a chat backend, and LinkedIn doesn't grant third-party apps access to a user's connections without a partner agreement. Instead:

- **Contacts** come in via a `.vcf` file the user exports from their phone (universal format on iOS/Android/Google Contacts) and sends in the chat.
- **LinkedIn** is just an optional profile URL per contact, set manually or in bulk via LinkedIn's own connections export (CSV), so reminder messages can link straight to the profile.
- **Reminders** are existing NanoClaw scheduled tasks that run the `reconnect` container skill, which reads the contact list and messages the user via the group's existing channel.

Read `container/skills/reconnect/SKILL.md` for the full data format and operations before proceeding — this skill just gets it set up for the user.

## Step 1: Choose a group

AskUserQuestion: "Which chat should manage your contacts and send reconnect reminders?"
1. **Main group** — your existing main chat
2. **Dedicated group** — create a new group just for this

If dedicated, help register it (see `/customize` or the group registration flow) before continuing.

## Step 2: Explain the import flow

Tell the user, concretely:
1. Export their phone contacts as a `.vcf` file (iOS: Contacts app → select contacts → Share → "Save as vCard" or via iCloud.com; Android/Google: contacts.google.com → Export → vCard).
2. Send that file in the chat you chose in Step 1.
3. The agent will parse it, then ask which contacts they actually want reconnect reminders for (not everyone in an address book needs one) and at what frequency.

Optionally, if they want LinkedIn links attached: mention they can either paste individual LinkedIn profile URLs per contact as they go, or export their LinkedIn connections (Settings → Data Privacy → Get a copy of your data → Connections) and send that CSV the same way.

Don't do the import yourself here — that happens naturally in chat once the user sends the file, per `container/skills/reconnect/SKILL.md`.

## Step 3: Default frequencies

AskUserQuestion: "Fréquence de rappel par défaut si tu ne précises rien pour un contact ?" — offer sensible defaults the agent will use (and can be overridden per contact or per tag): e.g. famille/proches every 30 days, amis every 90 days, réseau/pro every 180 days. Record the user's preference in the group's `CLAUDE.md` (Step 4) so it's remembered.

## Step 4: Update the group's CLAUDE.md

Add a short section to the group's `CLAUDE.md` (`groups/<folder>/CLAUDE.md`) pointing to the system:

```markdown
## Contact Reconnection

This group tracks contacts to reconnect with in `reconnect/contacts.json`. See the `reconnect` container skill for the full workflow (import, add, set frequency, log a call, list who's overdue).

Default reminder frequencies (used when the user doesn't specify one): <the defaults agreed in Step 3>.
```

## Step 5: Schedule the periodic check

Ask how often to check for overdue contacts (weekly is a reasonable default — the check itself is a no-op if nobody's overdue, so frequent checks are cheap). Insert a scheduled task directly into the database (this mirrors how other NanoClaw skills register recurring tasks — see `/add-karpathy-llm-wiki` for the same pattern):

```bash
npx tsx -e "
const Database = require('better-sqlite3');
const { CronExpressionParser } = require('cron-parser');
const db = new Database('store/messages.db');
const interval = CronExpressionParser.parse('<cron-expr>', { tz: process.env.TZ || 'UTC' });
const nextRun = interval.next().toISOString();
db.prepare('INSERT INTO scheduled_tasks (id, group_folder, chat_jid, prompt, schedule_type, schedule_value, context_mode, next_run, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').run(
  'reconnect-check',
  '<group_folder>',
  '<chat_jid>',
  'Run the scheduled reconnect check per the reconnect container skill: read reconnect/contacts.json, find contacts overdue for reconnection, and if any are overdue send one friendly message suggesting 2-3 of the most-overdue. Do nothing if the file is missing, empty, or nobody is overdue.',
  'cron',
  '<cron-expr>',
  'group',
  nextRun,
  'active',
  new Date().toISOString()
);
db.close();
"
```

Use the group's `folder` and `chat_jid` from the `registered_groups` table. Cron examples: `0 9 * * 1` (weekly, Monday 9am), `0 9 1 * *` (monthly, 1st at 9am). Substitute `<group_folder>`, `<chat_jid>`, `<cron-expr>` accordingly.

## Step 6: Verify

Tell the user:
1. Send a `.vcf` export in the chosen chat to test the import flow.
2. Ask "qui devrais-je appeler ?" to test the overdue check on demand.
3. Say "j'ai appelé <nom>" to test logging a call.

The scheduled task will otherwise run silently in the background and only message the user when someone is actually overdue.
