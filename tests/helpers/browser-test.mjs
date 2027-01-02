import { test as base } from '@playwright/test';
import { preview } from 'vite';
import { exportedAuthorizationFixture } from './exported-authorization.mjs';
import { startPortal } from './portal-browser.mjs';

export const test = base.extend({
  closeContexts: [async ({ browser }, use) => {
    try {
      await use();
    } finally {
      await Promise.all(browser.contexts().map(context => context.close()));
    }
  }, { auto: true, box: true }],
  portal: async ({ browser }, use) => {
    const portal = await startPortal(browser);
    try {
      await use(portal);
    } finally {
      await portal.close();
    }
  },
  builtPortal: async ({ browser }, use) => {
    const server = await preview({ preview: { host: '127.0.0.1', port: 0 }, logLevel: 'error' });
    try {
      await use({ browser, origin: new URL(server.resolvedUrls.local[0]).origin });
    } finally {
      await server.close();
    }
  },
  authorization: async ({}, use) => {
    const fixture = await exportedAuthorizationFixture();
    try {
      await use(fixture);
    } finally {
      await fixture.db.close();
    }
  },
});
