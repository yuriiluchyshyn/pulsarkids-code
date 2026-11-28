import { test as base } from 'playwright-bdd';
import { AdminShowcasePage } from './pages/AdminShowcasePage';
import { ParentLoginPage } from './pages/ParentLoginPage';
import { EventsRecorder } from './support/EventsRecorder';
import { OwnerApi } from './support/OwnerApi';

/** What every step may ask for: the pages (Page Object Model) and the owner's side of the API. */
export const test = base.extend<{ parentLogin: ParentLoginPage; adminShowcase: AdminShowcasePage; owner: OwnerApi; events: EventsRecorder }>({
  parentLogin: async ({ page }, use) => {
    await use(new ParentLoginPage(page));
  },
  adminShowcase: async ({ page }, use) => {
    await use(new AdminShowcasePage(page));
  },
  owner: async ({ request }, use) => {
    await use(new OwnerApi(request));
  },
  // Automatic: it must listen before the first page opens.
  events: [
    async ({ page }, use) => {
      await use(new EventsRecorder(page));
    },
    { auto: true },
  ],
});
