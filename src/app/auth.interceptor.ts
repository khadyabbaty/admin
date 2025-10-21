// src/app/interceptors/auth.interceptor.ts
import { Injectable } from '@angular/core';
import { HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    let headers = req.headers;

    const raw = localStorage.getItem('access_token');
    if (raw) {
      const token = raw.startsWith('Bearer ') ? raw : `Bearer ${raw}`;
      headers = headers.set('Authorization', token);
    }
    const orgId = localStorage.getItem('orgId');
    if (orgId) headers = headers.set('X-Organisation-Id', orgId);

    return next.handle(req.clone({ headers }));
  }
}
