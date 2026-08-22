# Privacy

Short version: Lighthouse has no server, no account, and no analytics. Everything
it knows about your family is in your browser and nowhere else.

## What is stored, and where

In your browser's **local storage**, on the device you are using:

- the children you added — Roblox username, user ID, avatar URL
- the presence readings it took, for the last 30 days
- friend records: user IDs, the risk flags it worked out, your own notes and verdicts
- cached public profiles and game details, so it doesn't re-fetch constantly
- your settings — quiet hours, daily budget, relay address, checklist progress

This never leaves the device. It is not synced, not backed up, and not visible to
anyone else — including whoever hosts the page. Clearing your browser data erases
it. **Setup → Erase everything** does the same on demand.

Each device keeps its own copy. Nothing is shared between them.

## What is sent, and to whom

Only to Roblox, and only their public API — the same requests a browser makes when
you visit a profile page while logged out:

| Host | For |
|---|---|
| `users.roblox.com` | resolving usernames, profiles, creation dates, account search |
| `friends.roblox.com` | the public friend list and its size |
| `presence.roblox.com` | offline / online / in-game |
| `games.roblox.com` | game details, favourites when the account allows it |
| `thumbnails.roblox.com` | avatar and game images |
| `groups.roblox.com` | public group memberships |
| `apis.roblox.com` | content maturity ratings |

No Roblox password is ever requested, stored or used. Lighthouse never signs in as
anybody and never writes anything to a Roblox account.

## The relay

Browsers refuse to let one site read another unless the second site says it's
allowed, and Roblox does not. So a hosted copy of Lighthouse forwards its requests
through a small relay.

The relay in `relay/worker.js` keeps no logs, stores nothing, sets no cookies and
forwards no credentials. It only accepts the specific endpoints Lighthouse uses.
Requests pass through it; nothing stays.

If you run Lighthouse from `local/lighthouse-server.py` there is no relay at all —
the forwarding happens on your own machine and stops when you close the window.

If you use a relay someone else hosts, the operator's infrastructure sees the
requests in transit, the same way any proxy would. Deploy your own if that matters
to you — it takes about two minutes and costs nothing.

## Children's data

Lighthouse is a tool for a parent to use on their own family's accounts, on their
own device. It holds no data for anyone, transmits nothing to its authors, and has
no way to identify a user. There is no account to delete because there is no
account.

If you deploy a public relay for other families, note that you are then handling
their requests. The relay is written to store nothing precisely so this stays
true, but the responsibility becomes yours.

## Not affiliated with Roblox

Lighthouse is an independent project. It is not affiliated with, endorsed by, or
connected to Roblox Corporation. "Roblox" is their trademark.
