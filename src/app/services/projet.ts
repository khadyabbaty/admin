import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { environment } from '../../environments/environment';

export interface Projet {
  id: string | number;
  nom: string;
  organisation: string;
  createur?: string;
  type?: 'Financier' | 'Nature' | 'Parrainage' | 'Événementiel';
  objectif?: number | null;
  collecte?: number | null;
  statut: 'En cours' | 'Terminé' | 'À venir';
  dateDebut?: string;
  dateFin?: string;
  description?: string;
  lieux?: string;
  nombreBeneficiaires?: number;
  participants?: number;
}

interface ActiviteAPI {
  id: string;
  titre: string;
  description?: string;
  dateDebut?: string;
  dateFin?: string;
  lieu?: string;
  image?: string;

  organisation?: { id: string; nom: string } | null;
  organisationId?: string | null;
  organisationNom?: string | null;

  utilisateurNom?: string | null;
  userNom?: string | null;
  createdByName?: string | null;
  createdByFullName?: string | null;
  createdByUsername?: string | null;
  createdByEmail?: string | null;

  utilisateur?: { id?: string; nom?: string; fullName?: string; username?: string; email?: string } | null;
  createdBy?:  { id?: string; nom?: string; fullName?: string; username?: string; email?: string } | null;
}

type HttpOpts = { headers: HttpHeaders; withCredentials: boolean };

@Injectable({ providedIn: 'root' })
export class ProjetService {
  private readonly API = (environment.apiUrl || '').replace(/\/+$/, '');
  private readonly baseUrl = `${this.API}/api/activites`;

  constructor(private http: HttpClient) {}

  /* ---------------- Helpers auth ---------------- */

  private getToken(): string | null {
    const keys = ['access_token', 'token', 'jwt', 'id_token'];
    for (const k of keys) {
      const v = localStorage.getItem(k) || sessionStorage.getItem(k);
      if (v) return v.startsWith('Bearer ') ? v.slice(7) : v;
    }
    return null;
  }

  private authOpts(): HttpOpts {
    const token = this.getToken();
    let headers = new HttpHeaders();
    if (token) headers = headers.set('Authorization', `Bearer ${token}`);
    // ❌ pas de X-ORGANISATION-ID côté front
    return { headers, withCredentials: false };
  }

  /* ---------------- API ---------------- */

  /** Liste : pas d’orgId → on laisse le back décider de ce qu’il renvoie */
  getProjets(): Observable<Projet[]> {
    const url = `${this.baseUrl}?scope=all`;
    return this.http.get<ActiviteAPI[]>(url, this.authOpts()).pipe(
      map(list => (Array.isArray(list) ? list : []).map(a => this.toProjet(a))),
      catchError(err => throwError(() => err))
    );
  }

  /** Détail */
  getProjetById(id: string | number): Observable<Projet | undefined> {
    return this.http.get<ActiviteAPI>(`${this.baseUrl}/${id}`, this.authOpts()).pipe(
      map(a => this.toProjet(a)),
      catchError(err => throwError(() => err))
    );
  }

  /** Suppression */
  deleteProjet(id: string | number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`, this.authOpts());
  }

  /* ---------------- mapping ---------------- */

  private pickCreatorName(a: ActiviteAPI): string | undefined {
    const flat =
      a.createdByFullName ??
      a.createdByName ??
      a.utilisateurNom ??
      a.userNom ??
      a.createdByUsername ??
      a.createdByEmail;
    if (flat && String(flat).trim()) return String(flat).trim();

    const obj = a.createdBy ?? a.utilisateur ?? null;
    if (obj) {
      const oFlat = obj.fullName ?? (obj as any).nom ?? obj.username ?? obj.email;
      if (oFlat && String(oFlat).trim()) return String(oFlat).trim();
    }
    return undefined;
  }

  private toProjet(a: ActiviteAPI): Projet {
    const orgNom = (a.organisationNom ?? a.organisation?.nom ?? '—')?.toString().trim();
    const createur = this.pickCreatorName(a) ?? '—';

    return {
      id: a.id,
      nom: (a.titre ?? '—').trim(),
      organisation: orgNom || '—',
      createur,
      statut: this.computeStatut(a.dateDebut, a.dateFin),
      dateDebut: a.dateDebut,
      dateFin: a.dateFin,
      description: a.description,
      lieux: a.lieu,
      type: undefined,
      objectif: null,
      collecte: null
    };
  }

  private computeStatut(
    dateDebut?: string,
    dateFin?: string
  ): 'En cours' | 'Terminé' | 'À venir' {
    const parse = (d?: string) => (d ? new Date(`${d}T00:00:00`) : undefined);
    try {
      const today = new Date();
      const d0 = parse(dateDebut);
      const d1 = parse(dateFin);

      if (d0 && d1) {
        if (today < d0) return 'À venir';
        if (today > d1) return 'Terminé';
        return 'En cours';
      }
      if (d0 && !d1) return today < d0 ? 'À venir' : 'En cours';
      if (!d0 && d1) return today > d1 ? 'Terminé' : 'En cours';
    } catch {}
    return 'En cours';
  }
}
