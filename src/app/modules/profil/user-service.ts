import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

export interface User {
  id: string | null;          // id utilisateur (inconnu ici -> null)
  username: string;
  email: string | null;
  adresse: string | null;
  telephone: string | null;
  profil: string | null;      // URL photo de profil
  orgId: string | null;       // id d’organisation
  roles: string[] | null;
}

interface AuthMeDTO {
  username: string;
  orgId?: string | number | null;
  roles?: string[] | string | null;
  email?: string | null;
  adresse?: string | null;
  telephone?: string | null;
  profil?: string | null;
}

export interface UpdateProfileRequest {
  email?: string | null;
  adresse?: string | null;
  telephone?: string | null;
  profil?: string | null; // URL/avatar
}

/* ---------- helpers locaux (pas d’intercepteur) ---------- */
const isBrowser = typeof window !== 'undefined';
const isUuid = (s: string) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(String(s || ''));

const lsGet = (k: string) => { try { return isBrowser ? localStorage.getItem(k) : null; } catch { return null; } };
const lsSet = (k: string, v: string) => { try { if (isBrowser) localStorage.setItem(k, v); } catch {} };

/** Construit les en-têtes avec Authorization: Bearer <token> */
function buildAuthHeaders(): HttpHeaders {
  let h = new HttpHeaders();
  const raw = lsGet('access_token');
  if (raw) h = h.set('Authorization', raw.startsWith('Bearer ') ? raw : `Bearer ${raw}`);
  return h;
}

/** Fallback: lit quelques infos du JWT si /auth/me ne les renvoie pas */
function parseJwtFallback(): Partial<AuthMeDTO> {
  try {
    const raw = lsGet('access_token'); if (!raw) return {};
    const token = raw.startsWith('Bearer ') ? raw.slice(7) : raw;
    const [, p] = token.split('.'); if (!p) return {};
    const json = atob(p.replace(/-/g, '+').replace(/_/g, '/'));
    const claims = JSON.parse(json);

    const roles = Array.isArray(claims.roles) ? claims.roles : (claims.roles ? [claims.roles] : []);
    const orgId = claims.orgId ?? claims.org_id ?? claims.organisationId ?? claims.organisation_id ?? null;

    return { username: claims.sub, profil: claims.profil ?? null, roles, orgId };
  } catch { return {}; }
}

@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly apiRoot = (environment.apiUrl || '').replace(/\/+$/, '');
  private readonly meUrl = `${this.apiRoot}/auth/me`;
  private readonly profileUpdateUrl = `${this.apiRoot}/auth/me`; // <-- adapte si ton back expose une autre route

  constructor(private http: HttpClient) {}

  /** Normalise le DTO en User (sans confondre id utilisateur et orgId) */
  private mapDto(dto: AuthMeDTO): User {
    const roles = Array.isArray(dto.roles) ? dto.roles : (dto.roles ? [dto.roles] : []);
    const orgId = dto.orgId != null ? String(dto.orgId) : null;
    return {
      id: null, // on ne connaît pas l'id utilisateur ici
      username: dto.username,
      email: dto.email ?? null,
      adresse: dto.adresse ?? null,
      telephone: dto.telephone ?? null,
      profil: dto.profil ?? null,
      orgId,
      roles: roles.length ? roles : null,
    };
  }

  /** GET /auth/me (+Authorization) */
  getProfile(): Observable<User> {
    return this.http.get<AuthMeDTO>(this.meUrl, { headers: buildAuthHeaders() }).pipe(
      map(dto => {
        const api = this.mapDto(dto || ({} as any));
        const fb  = parseJwtFallback();

        const merged: User = {
          id: null,
          username: api.username || (fb.username as string) || '',
          email: (api.email ?? fb.email ?? null) as any,
          adresse: (api.adresse ?? (fb as any).adresse ?? null) as any,
          telephone: (api.telephone ?? (fb as any).telephone ?? null) as any,
          profil: (api.profil ?? (fb as any).profil ?? null) as any,
          orgId: api.orgId ?? (fb.orgId != null ? String(fb.orgId) : null),
          roles: api.roles ?? (fb.roles as string[] | null) ?? null,
        };

        if (merged.orgId && isUuid(merged.orgId)) lsSet('orgId', merged.orgId);
        return merged;
      }),
      catchError((err: HttpErrorResponse) =>
        throwError(() => ({
          status: err.status,
          message:
            err.status === 401 ? 'Session expirée. Connecte-toi.' :
            err.status === 404 ? 'Profil introuvable.' :
            err.error?.message || err.message || 'Erreur lors du chargement du profil.',
        }))
      )
    );
  }

  /** PUT /auth/me (+Authorization) — met à jour les champs modifiables */
  updateProfile(data: UpdateProfileRequest): Observable<User> {
    const body: UpdateProfileRequest = {
      email: data.email ?? null,
      adresse: data.adresse ?? null,
      telephone: data.telephone ?? null,
      profil: data.profil ?? null,
    };

    return this.http.put<AuthMeDTO>(this.profileUpdateUrl, body, {
      headers: buildAuthHeaders(),
    }).pipe(
      map(dto => this.mapDto(dto)),
      catchError((err: HttpErrorResponse) =>
        throwError(() => ({
          status: err.status,
          message:
            err.status === 401 ? 'Session expirée. Connecte-toi.' :
            err.status === 404 ? 'Profil introuvable.' :
            err.error?.message || err.message || 'Mise à jour impossible.',
        }))
      )
    );
  }

  /** (Optionnel) expose l’orgId du cache si besoin ailleurs */
  getCachedOrgId(): string | null {
    const v = lsGet('orgId');
    return v && isUuid(v) ? v : null;
    }
    // + à ajouter dans user-service.ts
uploadProfilePhoto(file: File) {
  const fd = new FormData();
  fd.append('file', file);

  return this.http.post<AuthMeDTO>(`${this.apiRoot}/auth/me/photo`, fd, {
    headers: buildAuthHeaders(), // Authorization: Bearer ...
  }).pipe(
    map(dto => this.mapDto(dto))
  );
}

}
