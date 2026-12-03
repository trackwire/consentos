import { defineNuxtModule } from '@nuxt/kit';
import type {} from '@trackwire/nuxt';
import { consentLoaderScript } from './index';

export default defineNuxtModule({
  meta: {
    name: '@trackwire/consentos',
  },
  moduleDependencies: {
    '@trackwire/nuxt': {},
  },
  setup(_, nuxt) {
    nuxt.hook('tracking:drivers', (manifest) => {
      manifest.consentDriver('consentos', { from: '@trackwire/consentos', name: 'ConsentOsDriver' });
    });

    nuxt.hook('modules:done', () => {
      const consent = nuxt.options.runtimeConfig.public.tracking.consent;
      if (consent?.driver !== 'consentos' || !consent.url || !consent.siteId) return;

      nuxt.options.app.head.script ??= [];
      nuxt.options.app.head.script.push({ ...consentLoaderScript({ url: consent.url, siteId: consent.siteId }), tagPriority: 'critical' });
    });
  },
});
