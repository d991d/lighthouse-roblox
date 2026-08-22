# Lighthouse for Roblox

A parent's watch console for Roblox. It notices the things Roblox's own dashboard
doesn't put in front of you — late-night sessions, a friend list growing faster
than usual, an account added three days ago with a Discord handle in its bio.

**No account. No server holding your family's data. Nothing to install.**
One HTML file that runs in any browser and keeps everything on your device.

---

## What it does

| | |
|---|---|
| **Watch** | Presence sampled while the page is open, drawn as a day-by-hour grid so you can see *when* they play, not just how long. Quiet hours shaded. |
| **Friends** | Reads the whole friend list, then checks each account: how new it is, whether the bio pushes contact off Roblox, whether it appeared this week. Scored, worst first. |
| **Games** | Paste any game link for its official content maturity rating, the descriptors behind it, and the signals Roblox doesn't show — how new the game is, whether the creator is verified. |
| **Alts** | Searches Roblox for accounts near your child's name. Every parental control is bound to one account; a second one makes the dashboard go quiet. |
| **Setup** | A checklist through the controls that actually enforce, with deep links. |

## What it deliberately cannot do

Roblox has no parental API. Open Cloud is for game developers. Lighthouse is
built entirely on the **public, unauthenticated** web API — the same things anyone
can see on a profile page. That is a design decision, not a missing feature.

- **It cannot read chat or messages.** No public API exposes them. Any product
  that claims to is signing in as your child.
- **It cannot unfriend, block or ban.** Lighthouse flags and links; you act in
  Roblox. An app that does this for you is holding your child's password, and
  Roblox may ban the account for it.
- **It cannot see Robux spending.** Use Roblox's own spending limit.
- **It cannot enforce a time limit.** It observes. Roblox's screen-time setting
  and your operating system's limits are what stop play.
- **It cannot count time while it is closed.** Presence is sampled by the open
  page. Read the totals as a pattern, not an audit.

Roblox's own controls got considerably stronger in April 2026 — age-tiered
accounts, screen-time limits, spending caps, per-game blocking. Lighthouse is not
a replacement for those. Turn them on first; the Setup tab walks you through it.

---

## Run it

### On your own computer, in one line

```
python3 local/lighthouse-server.py
```

Your browser opens with live data already connected. Nothing to configure. Leave
that window open while you use it; Ctrl-C stops it. Mac users can double-click
`local/Start Lighthouse.command` instead.

The launcher is a small local server: it hands your browser the app and forwards
its Roblox lookups from the same address, which is what sidesteps the browser's
cross-origin block. It writes no files and keeps no logs.

### On your phone and tablet

That needs a web address, which means two free pieces:

**1. The relay** — Roblox's servers don't send the header browsers require before
letting one site read another, so a hosted page needs something to forward its
requests.

- `dash.cloudflare.com` → **Workers & Pages** → **Create** → **Start with Hello World**
- Paste in `relay/worker.js`, add your Pages address to `ALLOWED_ORIGINS`, **Deploy**
- Copy the `https://<name>.<you>.workers.dev` address

**2. The page** — GitHub Pages serves `index.html` from this repo. Enable it under
**Settings → Pages → Source: GitHub Actions**; the included workflow does the rest
on every push to `main`.

Then either paste the relay address into **Setup → Relay address** on each device,
or set `DEFAULT_RELAY` near the top of the script in `index.html` and everyone who
opens your link is connected with no setup at all.

Install it as an app: **iPhone/iPad** Share → Add to Home Screen · **Android** ⋮ →
Install app · **desktop** the install icon in the address bar.

Cloudflare's free tier is 100,000 requests a day. A full friend scan of a
100-friend account costs about 210.

---

## First three minutes

1. **Watch** → add the username (the one after the @ on their profile, not the
   display name)
2. **Friends → Scan friend list** — the highest-value single click
3. **Setup** → work down the checklist. The friend request from a parent account
   is the one that upgrades presence from "online" to "in *this* game"

Two things that look like faults but aren't: the charts start empty because there
is no history until it has watched for a while, and the first friend scan marks
nobody as new — it is establishing the baseline. From the second scan on, anyone
added gets flagged.

---

## Privacy

Everything Lighthouse learns is stored in your browser's local storage, on your
device. There is no account, no server, no analytics, and no data about your
child leaves your machine except the public API calls themselves. See
[PRIVACY.md](PRIVACY.md).

If you host a relay for other people, you become a forwarder of their requests.
The relay stores nothing, but keep `ALLOWED_ORIGINS` set to your own page.

## Layout

```
index.html                 the whole app, one self-contained file
relay/worker.js            Cloudflare Worker relay (endpoint-locked)
relay/wrangler.toml        for deploying from the command line
local/lighthouse-server.py one-line local launcher, app + relay in one
.github/workflows/pages.yml publishes index.html to GitHub Pages
```

## Contributing

Issues and pull requests welcome. Two ground rules, and they are not negotiable:

1. **Nothing that requires a child's Roblox credentials.** No session cookies, no
   sign-in, no scraping behind auth.
2. **Nothing that ships a family's data off their device** without that being the
   explicit, obvious point of the change.

MIT licensed. Not affiliated with, endorsed by, or connected to Roblox Corporation.
