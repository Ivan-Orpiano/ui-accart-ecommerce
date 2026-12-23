# AcCart account settings

Open [Account settings](http://localhost:5173/account/settings) from **My account** or the shortcut in the navigation bar. The [privacy policy](http://localhost:5173/privacy-policy) is public.

## Run locally

1. Start the integrated Auth and Settings stack from the `setting-service` repository with `docker compose up -d --build --wait`. Follow that project's README for initial database and Gmail configuration. Use an account registered on this stack.
2. In this storefront directory, run `docker compose up -d --build --wait`. For a development server instead, use `npm install` and `npm run dev`. Both options use port 5173.
3. Open [the store](http://localhost:5173). Use `localhost` consistently so email links and session cookies use the same host.

Both Vite and Nginx proxy requests through the storefront origin. Leave `VITE_AUTH_API_URL` unset or set it to `/api/v1/auth`. Remove any old direct Auth URL from `.env.local`. To override a target, supply an origin without a trailing slash. For Docker Desktop use `host.docker.internal` to reach a service on the host.

| Browser path | Vite default | Compose default | Override |
| --- | --- | --- | --- |
| `/api/v1/auth` | 127.0.0.1 port 18081 | host.docker.internal port 18081 | `ACCART_AUTH_TARGET` |
| `/api/v1/settings` | 127.0.0.1 port 8083 | host.docker.internal port 8083 | `ACCART_SETTINGS_TARGET` |

Checkout still uses the separate checkout service. A saved default shipping address pre-fills checkout. Shoppers can select another address or type a new one. Editing the checkout form leaves the address book unchanged.

## How it works

- The Axios client in `src/api/auth-client.ts` shares the in-memory access token with Settings. Public policy and password recovery calls omit the bearer. Session recovery retries a read once for the same shopper and permissions. Shoppers explicitly resubmit edits after a session change.
- The Redux Toolkit settings slice keeps profile and appearance data for the current session. The shared loading component `withSettingsData` displays the profile and appearance screens with independent retries. Other sections load their own data on demand. Passwords, setup secrets and verification codes stay out of Redux and browser storage.
- `SettingsProvider` supplies the effective color scheme via React Context and applies it across the store. The system option follows changes to the device theme.
- An HTTPS URL supplies the profile photo. Confirm changed email addresses in the same session using the emailed token. Local SMS codes appear in [Mailpit](http://localhost:18025). The app asks for a fresh authenticator code at sign-in if two-factor authentication is enabled. There are no backup codes or lost-device recovery in this stack.
- Privacy and notification choices use the policy version displayed to the shopper. Essential messages remain enabled. A deletion request turns off optional processing and goes to review. Configure real controller, contact and retention details in the backend before launch.

## Verify

Run `npm run lint`, `npm run build` and `npm test`. The default Playwright suite mocks APIs. It uses an installed Chromium or Chrome.

For an end-to-end test with a synthetic account, stop any storefront container on port 5173 and run the following from the backend directory.

```sh
docker compose -f docker-compose.yml -f docker-compose.mailpit.yml up -d --wait
```

From the storefront, run `ACCART_LIVE=1 npm test` in a POSIX shell or `$env:ACCART_LIVE='1'` followed by `npm test` in PowerShell. The test checks that the integrated Auth container is using Mailpit before registering a shopper. Afterward unset the flag and restore Gmail from the backend directory with `docker compose up -d --wait`, even if the test fails. SMTP credentials belong only in the backend environment.
