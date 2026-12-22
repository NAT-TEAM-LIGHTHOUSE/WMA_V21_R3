// Adds X-EPA-Token to every request that goes to your REST API.
// Register in app.module.ts:
//   providers: [{ provide: HTTP_INTERCEPTORS, useClass: EpaInterceptor, multi: true }]
import { Injectable } from '@angular/core';
import { HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { Observable } from 'rxjs';
import { EPA_CONFIG, EpaService } from './epa.service';

@Injectable()
export class EpaInterceptor implements HttpInterceptor {
  constructor(private epa: EpaService) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    const t = this.epa.token;
    if (t && req.url.startsWith(EPA_CONFIG.apiBase) && !req.url.includes(EPA_CONFIG.nonceUrl)) {
      req = req.clone({ setHeaders: { 'X-EPA-Token': t } });
    }
    return next.handle(req);
  }
}
