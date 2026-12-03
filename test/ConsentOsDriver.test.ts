import { afterEach, describe, expect, it, vi } from 'vitest';
import { Tracker } from '@trackwire/core';
import { ConsentOsDriver, consentLoaderScript } from '../src';

type ConsentOsWindow = Window & { ConsentOS?: { getAcceptedCategories: () => string[], showPreferences: () => void } };

const target = window as ConsentOsWindow;

function makeDriver(): ConsentOsDriver {
  return ConsentOsDriver.create({ driver: 'consentos', url: 'https://consent.example.com', siteId: 'site' })!;
}

describe('ConsentOsDriver', () => {
  afterEach(() => {
    delete target.ConsentOS;
    vi.restoreAllMocks();
  });

  it('needs a url and a site id', () => {
    expect(ConsentOsDriver.create({ driver: 'consentos', url: undefined, siteId: undefined })).toBeNull();
    expect(ConsentOsDriver.create({ driver: 'consentos', url: 'https://consent.example.com', siteId: '' })).toBeNull();
  });

  it('reads accepted categories from ConsentOS', () => {
    const driver = makeDriver();

    expect(driver.available).toBe(false);
    expect(driver.accepted()).toEqual(['necessary']);

    target.ConsentOS = { getAcceptedCategories: () => ['necessary', 'analytics'], showPreferences: vi.fn() };

    expect(driver.available).toBe(true);
    expect(driver.accepted()).toEqual(['necessary', 'analytics']);
  });

  it('reports consent changes from both ConsentOS events', () => {
    const driver = makeDriver();
    const listener = vi.fn();
    driver.onChange(listener);

    document.dispatchEvent(new CustomEvent('consentos:consent-change', { detail: { accepted: ['necessary', 'marketing', 1] } }));
    document.dispatchEvent(new CustomEvent('consentos:consent-synced', { detail: { accepted: ['necessary'] } }));
    document.dispatchEvent(new CustomEvent('consentos:consent-change', { detail: {} }));

    expect(listener.mock.calls).toEqual([[['necessary', 'marketing']], [['necessary']]]);
  });

  it('opens the ConsentOS preferences', () => {
    const showPreferences = vi.fn();
    target.ConsentOS = { getAcceptedCategories: () => [], showPreferences };

    makeDriver().openPreferences();

    expect(showPreferences).toHaveBeenCalledOnce();
  });

  it('registers with the tracker under its driver name', () => {
    target.ConsentOS = { getAcceptedCategories: () => ['necessary', 'marketing'], showPreferences: vi.fn() };
    const tracker = new Tracker({ consent: { driver: 'consentos', url: 'https://consent.example.com', siteId: 'site' } });

    tracker.consent.extend(ConsentOsDriver);
    tracker.boot();

    expect(tracker.consent.available).toBe(true);
    expect(tracker.consent.isGranted('marketing')).toBe(true);
    expect(tracker.consent.isGranted('analytics')).toBe(false);
  });

  it('grants only necessary when it is not configured', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    target.ConsentOS = { getAcceptedCategories: () => ['necessary', 'marketing'], showPreferences: vi.fn() };
    const tracker = new Tracker({ consent: { driver: 'consentos', url: undefined, siteId: undefined } });

    tracker.consent.extend(ConsentOsDriver);
    tracker.boot();

    expect(tracker.consent.available).toBe(false);
    expect(tracker.consent.isGranted('necessary')).toBe(true);
    expect(tracker.consent.isGranted('marketing')).toBe(false);
    expect(warn).toHaveBeenCalledWith('[tracking] Consent driver "consentos" could not be created, only "necessary" is granted.');
  });

  it('describes the loader script', () => {
    expect(consentLoaderScript({ url: 'https://consent.example.com', siteId: 'site' })).toEqual({
      'src': 'https://consent.example.com/consent-loader.js',
      'data-site-id': 'site',
      'data-api-base': 'https://consent.example.com',
    });
  });
});
