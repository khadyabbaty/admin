import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface Organisation {
  id?: string | number;
  nom: string;
  description: string;
  localisation: string;
  telephone?: string;
  siteWeb?: string;
  email?: string;
  statutVerifie: boolean;
  logo?: string; // nom de fichier côté back
}

@Injectable({ providedIn: 'root' })
export class OrganisationService {
  private readonly apiRoot = (environment.apiUrl || '').replace(/\/+$/, '');
  private readonly apiUrl  = `${this.apiRoot}/api/organisations`;

  constructor(private http: HttpClient) {}

  /** Récupère un JWT depuis les clés courantes */
  private getToken(): string | null {
    const keys = ['access_token', 'token', 'jwt', 'id_token'];
    for (const k of keys) {
      const v = localStorage.getItem(k) || sessionStorage.getItem(k);
      if (v) return v;
    }
    return null;
  }

  /** Options: Bearer obligatoire, cookies désactivés (100% JWT) */
 

  getAll(): Observable<Organisation[]> {
    return this.http.get<Organisation[]>(this.apiUrl, this.authOpts());
  }

  create(org: Organisation, logoFile?: File): Observable<Organisation> {
    const formData = this.buildFormData(org, logoFile);
    return this.http.post<Organisation>(this.apiUrl, formData, this.authOpts());
  }

  update(id: string | number, org: Organisation, logoFile?: File): Observable<Organisation> {
    const formData = this.buildFormData(org, logoFile);
    return this.http.put<Organisation>(`${this.apiUrl}/${String(id)}`, formData, this.authOpts());
  }

  delete(id: string | number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${String(id)}`, this.authOpts());
  }

  private buildFormData(org: Organisation, logoFile?: File): FormData {
    const fd = new FormData();
    fd.append('nom', org.nom ?? '');
    fd.append('description', org.description ?? '');
    fd.append('localisation', org.localisation ?? '');
    if (org.telephone != null) fd.append('telephone', org.telephone);
    if (org.siteWeb  != null)  fd.append('siteWeb',  org.siteWeb);
    if (org.email    != null)  fd.append('email',    org.email);
    // attendu en string côté Spring
    fd.append('statutVerifie', org.statutVerifie ? 'true' : 'false');
    if (logoFile) fd.append('logo', logoFile);
    return fd;
  }
  private authOpts() {
  const token = this.getToken();
  if (!token) throw new Error('[OrganisationService] Aucun token trouvé (connecte-toi).');
  const value = token.startsWith('Bearer ') ? token : `Bearer ${token}`;
  const headers = new HttpHeaders({ Authorization: value });
  return { withCredentials: false, headers };
}


}
