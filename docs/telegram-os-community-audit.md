# Read-only authorized community audit

The Telegram OS worker performs a daily audit of explicitly permitted group/channel IDs, in batches of eight each 15-minute worker run, capped at 200 per daily cycle. A change to the effective allowlist starts a fresh audit. Excluded and invalid IDs and every positive/private ID are skipped before calling Telegram. No bot joins, administrator grants, privacy mode changes, subscriptions, reads of personal/family chats, publication, or external replies are performed.

For each allowed source the bot checks its own membership and future-update eligibility using Telegram's read-only getChat/getChatMember/getMe calls. This is not a history fetch or a personal-account subscription inventory. Group privacy mode can restrict updates; even eligible access is not proof of actual receipt.

The retained seven-day count uses existing private stored records for the exact authorized chat and community/channel scopes. Up to 100 recent records are sampled for actual stored opportunity matches; the group ingestion pipeline deliberately omits many nonmatching messages. Do not equate retained records with all community traffic or use zero retained messages to recommend unsubscribing. High-score matches warrant priority review; other matches remain in the digest. The audit never automatically mutes or publishes.

One private audit snapshot per completed cycle (or batch while incomplete) is stored in the existing audit table. The dashboard and owner-only /audit command show the current authorized sources only. If the allowlist is empty, the audit explicitly records zero approved sources and performs no Telegram requests. It does not claim that the user's account has zero subscriptions.

Telegram Bot API: https://core.telegram.org/bots/api#getchatmember ; privacy/updates: https://core.telegram.org/bots/faq#what-messages-will-my-bot-get
