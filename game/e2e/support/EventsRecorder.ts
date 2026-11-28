import { expect, type Page, type Request } from '@playwright/test';

/** One event the game sent to `POST /api/events` (`core/app/analytics/apiRelay.ts`), with the session it was in. */
export interface SentEvent {
  name: string;
  params: Record<string, string | number>;
  session: string;
}

/**
 * Everything the game counted in this test, as it left the browser for our API — read off the requests themselves,
 * so a step sees what Google Analytics would get (and nothing that stayed in the queue). Plugged in before the first
 * page opens (an automatic fixture).
 */
export class EventsRecorder {
  readonly sent: SentEvent[] = [];

  constructor(private readonly page: Page) {
    page.on('request', (request) => this.read(request));
  }

  private read(request: Request): void {
    if (request.method() !== 'POST' || !new URL(request.url()).pathname.endsWith('/api/events')) return;
    try {
      const body = JSON.parse(request.postData() ?? '{}') as { session?: string; events?: { name: string; params?: SentEvent['params'] }[] };
      for (const event of body.events ?? []) this.sent.push({ name: event.name, params: event.params ?? {}, session: body.session ?? '' });
    } catch {
      /* not ours */
    }
  }

  /** The relay sends nothing before a person's first gesture: a tap where nothing is. */
  async touch(): Promise<void> {
    await this.page.mouse.click(2, 2);
  }

  named(name: string): SentEvent[] {
    return this.sent.filter((event) => event.name === name);
  }

  /** Waits for an event of that name to have been sent; its first copy. */
  async waitFor(name: string): Promise<SentEvent> {
    await this.touch();
    await expect.poll(() => this.named(name).length, { timeout: 10_000, message: `«${name}» was not sent` }).toBeGreaterThan(0);
    return this.named(name)[0];
  }

  /** Waits until the queue has surely left (the relay sends 1.5 s after the last event). */
  async settle(): Promise<void> {
    await this.touch();
    await expect.poll(() => this.sent.length, { timeout: 10_000 }).toBeGreaterThan(0);
    await this.page.waitForTimeout(2_000);
  }
}
