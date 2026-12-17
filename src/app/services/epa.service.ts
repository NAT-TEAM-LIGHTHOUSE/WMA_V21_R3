// Lighthouse EPA - Angular service (Angular 8+; uses native fetch for the local agent call).
//
// Flow:  isRunning()  -> keeps the Login button disabled until the agent answers
//        prepare()    -> gets a nonce from the ERP API, asks the agent to sign the device info
//        token        -> sent as X-EPA-Token on every API request by EpaInterceptor
import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export const EPA_CONFIG = {
  agentPort: 47821,
  // Where EpaFilter lives (your REST API). Same origin as the API calls below.
  apiBase: 'https://erp.client.com/api',
  nonceUrl: '/epa/nonce',
  pollMs: 3000,
};

@Injectable({ providedIn: 'root' })
export class EpaService {
  /** true while the agent answers on 127.0.0.1 */
  readonly running$ = new BehaviorSubject<boolean>(false);
  private _token: string | null = null;
  private timer: any = null;

  get token(): string | null { return this._token; }

  private agent(path: string): string { return `https://localhost:${EPA_CONFIG.agentPort}${path}`; }

  /** Call once at app start (e.g. in the login component). Keeps running$ up to date. */
  startWatching(): void {
    if (this.timer) { return; }
    const tick = async () => this.running$.next(await this.isRunning());
    tick();
    this.timer = setInterval(tick, EPA_CONFIG.pollMs);
  }

  stopWatching(): void { clearInterval(this.timer); this.timer = null; }

  async isRunning(): Promise<boolean> {
    try {
      const r = await fetch(this.agent('/v1/health'), { cache: 'no-store' });
      return r.ok;
    } catch { return false; }
  }

  /**
   * Call right before login (and again before the token gets old, default 10 min).
   * Resolves false when the agent is not running or refuses -> do NOT log in.
   */
  async prepare(): Promise<boolean> {
    try {
      if (!(await this.isRunning())) { this._token = null; return false; }
      const n = await fetch(EPA_CONFIG.apiBase + EPA_CONFIG.nonceUrl, { credentials: 'include', cache: 'no-store' });
      if (!n.ok) { return false; }
      const { nonce } = await n.json();
      const r = await fetch(this.agent('/v1/attest'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nonce }),
        cache: 'no-store',
      });
      if (!r.ok) { return false; }
      // envelope {payload, signature, publicKey, deviceId, alg} -> base64 header value
      this._token = btoa(unescape(encodeURIComponent(JSON.stringify(await r.json()))));
      return true;
    } catch { this._token = null; return false; }
  }
}
