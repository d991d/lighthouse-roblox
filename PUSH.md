# Putting this on GitHub

You need a GitHub account. Everything below is free.

## 1. Create the repository

On github.com: **New repository** → name it `lighthouse-roblox` → **Public**
(GitHub Pages only publishes from a public repo on a free account — and this repo
holds no personal data, only code) → **do not** add a README, licence or
.gitignore, they're already here → **Create**.

## 2. Push this folder

In Terminal, `cd` into this folder, then:

```
git init -b main
git add -A
git commit -m "Lighthouse for Roblox"
git remote add origin https://github.com/YOUR-USERNAME/lighthouse-roblox.git
git push -u origin main
```

If GitHub asks for a password, it wants a personal access token, not your account
password — github.com/settings/tokens → **Generate new token (classic)** → tick
`repo` → paste the token as the password.

## 3. Turn on Pages

Repository → **Settings** → **Pages** → **Source: GitHub Actions**. Save.

Push anything and the included workflow publishes it. Two minutes later your app
is live at:

```
https://YOUR-USERNAME.github.io/lighthouse-roblox/
```

Open that on the phones and tablets and install it to the home screen.

## 4. Deploy the relay

The hosted page can't reach Roblox without it — see README.

- `dash.cloudflare.com` → **Workers & Pages** → **Create** → **Start with Hello World**
- Paste in the contents of `relay/worker.js`
- Set `ALLOWED_ORIGINS` to `["https://YOUR-USERNAME.github.io"]`
- **Deploy**, then copy the `https://<name>.<you>.workers.dev` address

## 5. Wire them together

Open `index.html`, find this near the top of the script:

```js
const DEFAULT_RELAY = "";
const REPO_URL = "https://github.com/YOUR-USERNAME/lighthouse-roblox";
```

Put your relay address in the first and your repo address in the second, commit,
push. Now anyone who opens your link is connected with no setup at all.

```
git add index.html && git commit -m "Point at my relay" && git push
```

## Before you share it widely

- The relay is yours, so every visitor's Roblox lookups pass through your
  Cloudflare account. It stores nothing, but the free tier's 100,000 requests a
  day is shared across everyone using your link. Watch the Workers dashboard.
- Keep `ALLOWED_ORIGINS` set. Without it, any website can point at your relay.
- `PRIVACY.md` is written to be accurate for this build. If you change what the
  app stores or sends, change that file too.
