import type { ConsentDriver, ConsentDriverConfig } from '@trackwire/core';

declare module '@trackwire/core' {
  interface ConsentDriverConfigs {
    consentos: ConsentOsConfig
  }

  interface ConsentCategories {
    functional: true
    personalisation: true
  }
}

export interface ConsentOsConfig {
  url?: string
  siteId?: string
}

export interface ConsentLoaderScript {
  'src': string
  'data-site-id': string
  'data-api-base': string
}

interface ConsentOsWindow {
  ConsentOS?: {
    getAcceptedCategories: () => string[]
    showPreferences: () => void
  }
}

const CONSENT_EVENTS = ['consentos:consent-change', 'consentos:consent-synced'];

export class ConsentOsDriver implements ConsentDriver {
  static readonly driver = 'consentos';

  static create({ url, siteId }: ConsentDriverConfig<'consentos'>): ConsentOsDriver | null {
    return url && siteId ? new ConsentOsDriver() : null;
  }

  get available(): boolean {
    return Boolean(consentOs());
  }

  accepted(): string[] {
    return consentOs()?.getAcceptedCategories() ?? ['necessary'];
  }

  onChange(listener: (accepted: string[]) => void): void {
    for (const name of CONSENT_EVENTS) {
      document.addEventListener(name, (event) => {
        const accepted = event instanceof CustomEvent ? event.detail?.accepted : undefined;
        if (!Array.isArray(accepted)) return;

        listener(accepted.filter(category => typeof category === 'string'));
      });
    }
  }

  openPreferences(): void {
    consentOs()?.showPreferences();
  }
}

export function consentLoaderScript({ url, siteId }: Required<ConsentOsConfig>): ConsentLoaderScript {
  return {
    'src': `${url}/consent-loader.js`,
    'data-site-id': siteId,
    'data-api-base': url,
  };
}

function consentOs(): ConsentOsWindow['ConsentOS'] {
  return (window as Window & ConsentOsWindow).ConsentOS;
}
