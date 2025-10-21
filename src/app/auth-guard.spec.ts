import { inject } from '@angular/core';
import { CanActivateFn, Router, UrlTree } from '@angular/router';

function isValidToken(raw: string | null): boolean {
  if (!raw) return false;
  const token = raw.trim();
  if (!token || token === 'null' || token === 'undefined') return false;

  // Si c'est un JWT, vérifie exp
  const parts = token.split('.');
  if (parts.length === 3) {
    try {
      const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
      const json = decodeURIComponent(atob(base64).split('').map(c =>
        '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)
      ).join(''));
      const payload = JSON.parse(json);
      if (payload?.exp && Date.now() >= payload.exp * 1000) return false; // expiré
    } catch {
      // si parsing échoue, on accepte quand même (peut être un opaque token)
    }
  }
  return true;
}

export const authGuard: CanActivateFn = ():
  boolean | UrlTree => {
  const router = inject(Router);
  const token = localStorage.getItem('access_token') || sessionStorage.getItem('access_token');

  return isValidToken(token) ? true : router.parseUrl('/login');
};
