<p>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/trackwire/.github/master/profile/assets/images/logo/dark/logo.svg">
    <img alt="TrackWire" src="https://raw.githubusercontent.com/trackwire/.github/master/profile/assets/images/logo/light/logo.svg" width="230" height="60">
  </picture>
</p>

# @trackwire/consentos

[![CI](https://github.com/trackwire/consentos/actions/workflows/ci.yml/badge.svg)](https://github.com/trackwire/consentos/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/@trackwire/consentos?color=0d9488)](https://www.npmjs.com/package/@trackwire/consentos)
[![Bundle size](https://img.shields.io/bundlejs/size/@trackwire/consentos?color=0d9488)](https://bundlejs.com/?q=@trackwire/consentos)
[![Dependencies](https://img.shields.io/badge/dependencies-0-0d9488)](https://www.npmjs.com/package/@trackwire/consentos?activeTab=dependencies)
[![TypeScript](https://img.shields.io/badge/types-included-0d9488?logo=typescript&logoColor=white)](https://www.npmjs.com/package/@trackwire/consentos)
[![License](https://img.shields.io/badge/license-MIT-0d9488)](https://github.com/trackwire/consentos/blob/master/LICENSE)

[ConsentOS](https://github.com/ConsentOS/consentos) consent driver for [TrackWire](https://github.com/trackwire/core).

```bash
npm install @trackwire/core @trackwire/consentos
```

## Nuxt

```ts
export default defineNuxtConfig({
  modules: ['@trackwire/consentos/nuxt'],

  tracking: {
    consent: { driver: 'consentos', url: 'https://consent.example.com', siteId: 'your-site-id' },
  },
});
```

The module adds the ConsentOS loader script to the document head with critical priority. The consent config can also be written under `runtimeConfig.public.tracking`, but the script is added at build time, so `url` and `siteId` must be known then.

## Without a framework

Add the loader script to your page yourself; `consentLoaderScript({ url, siteId })` returns its attributes. Then register the driver:

```ts
tracker.consent.extend(ConsentOsDriver);
```

## Script blocking

ConsentOS holds back scripts by itself, independently of the tracker. It reads a script's `data-category` attribute and, when there is none, matches the script URL against built-in patterns: `analytics.` and `googletagmanager.com` are held as `analytics`, `facebook.net` as `marketing`, for example. Without the attribute, a script the tracker loads could still be held back by ConsentOS.

The Umami, Google Analytics and Meta Pixel drivers write their consent category to their scripts as `data-category`, which ConsentOS reads before the URL, so both make the same decision. Umami with `category: 'necessary'` on an `analytics.` subdomain, for example, loads without consent instead of being held as analytics. Drivers of your own should tag their scripts the same way.

## Behaviour

- Without `url` or `siteId` the driver is not created: no loader script is added, a warning is logged and only `necessary` is granted. Use `driver: 'none'` to run without a consent platform.
- Accepted categories are read from `window.ConsentOS.getAcceptedCategories()`; until ConsentOS loads, only `necessary` is accepted.
- `consentos:consent-change` and `consentos:consent-synced` update the accepted categories.
- `tracker.consent.openPreferences()` opens the ConsentOS preferences.
- The `functional` and `personalisation` categories are added to the `ConsentCategory` type.

## Development

```bash
npm install
npm run build
npm test
npm run lint
npm run typecheck
```

Releases are managed with [Changesets](https://github.com/changesets/changesets): add a changeset with `npm run changeset`, and the release workflow publishes merged versions to npm.

## License

[MIT](https://github.com/trackwire/consentos/blob/master/LICENSE)
