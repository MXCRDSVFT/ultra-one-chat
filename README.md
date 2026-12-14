# Ultra One Chat

Mobile-first installable PWA client for the existing Eve Ultra runtime, using the authenticated API surface in [Eve-Connect](https://github.com/MXCRDSVFT/Eve-Connect).

This repository is a client only. It does not run an inference engine, connect directly to Eve Ultra, or receive the Eve runtime bearer token.

## Configure

Set `VITE_EVE_CONNECT_URL` to the public HTTPS origin of the Eve-Connect deployment. Build with:

```sh
cp .env.example .env
npm install
npm run dev
```

For production:

```sh
npm run build
npm run preview
```

Add the exact deployed Ultra One Chat origin to Eve-Connect's server-side `EVE_CONNECT_ALLOWED_ORIGINS` setting. The Eve-Connect origin is allowed automatically; other origins are denied unless explicitly allowlisted.

## Security and state

- The user enters the separate Eve-Connect access token; it remains in page memory only.
- The Eve Ultra runtime token remains server-side in Eve-Connect.
- The service worker caches static app assets only. It never caches API responses.
- Conversation messages and access tokens are not persisted by this PWA.
- Only `/api/health` and `/api/infer` on Eve-Connect are used.
- Circuit 7, device enrollment, fleet control, memory administration, and identity transfer are not exposed.

## Platform status

The web client is implemented as an installable PWA. Its Knowledge tab searches the read-only curated index from the MXCRDSVFT Book of Secret Knowledge fork through Eve-Connect; the dedicated hacking/penetration-testing chapter and offensive-tool entries are excluded. No commands or linked tools are executed. A native Android APK/Capacitor wrapper is not yet present in this repository.
