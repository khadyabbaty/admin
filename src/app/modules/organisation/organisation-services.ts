// organisation-services.ts

import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface Organisation {
  id?: string | number;
  nom: string;
  description: string;
  localisation: string;
  telephone?: string;
  siteWeb?: string;
  email?: string;
  typeFichier?: string;
  statutVerifie?: string;
  valide?: boolean;
  logo?: string;
  createdAt?: string;
  updatedAt?: string;
}

@Injectable({ providedIn: 'root' })
export class OrganisationService {
  private readonly apiRoot = (environment.apiUrl || '').replace(/\/+$/, '');
  private readonly apiUrl = `${this.apiRoot}/api/organisations`;
  private readonly adminUrl = `${this.apiRoot}/api/admin/organisations`;

  constructor(private http: HttpClient) {}

  /**
   * ✅ Récupère le token depuis localStorage (où il est sauvegardé après login)
   */
  private getToken(): string | null {
    const token = localStorage.getItem('access_token');

    if (!token) {
      console.warn('⚠️ [OrganisationService] Aucun token trouvé - Connecte-toi d\'abord');
      return null;
    }

    console.log('🔐 [OrganisationService] Token trouvé');
    return token;
  }

  /**
   * ✅ Crée les headers avec le token Bearer
   */
  private getHeaders(): HttpHeaders {
    const token = this.getToken();

    if (!token) {
      return new HttpHeaders({
        'Content-Type': 'application/json'
      });
    }

    // Si le token commence déjà par 'Bearer ', on le garde tel quel
    const bearerToken = token.startsWith('Bearer ') ? token : `Bearer ${token}`;

    console.log('🔐 [OrganisationService] Token envoyé:', bearerToken.substring(0, 20) + '...');

    return new HttpHeaders({
      'Authorization': bearerToken,
      'Content-Type': 'application/json'
    });
  }

  /**
   * ✅ Options HTTP avec les headers
   */
  private getHttpOptions() {
    return {
      headers: this.getHeaders(),
      withCredentials: false
    };
  }

  // ========================================
  // 📋 CRUD DE BASE
  // ========================================

  /**
   * ✅ GET - Récupérer toutes les organisations
   */
  getAll(): Observable<Organisation[]> {
    console.log('📥 [OrganisationService] GET all organisations');
    return this.http.get<Organisation[]>(this.apiUrl, this.getHttpOptions());
  }

  /**
   * ✅ GET - Récupérer une organisation par ID
   */
  getById(id: string | number): Observable<Organisation> {
    console.log('🔍 [OrganisationService] GET organisation:', id);
    return this.http.get<Organisation>(`${this.apiUrl}/${String(id)}`, this.getHttpOptions());
  }

  /**
   * ✅ POST - Créer une nouvelle organisation
   */
  create(org: Organisation, logoFile?: File): Observable<Organisation> {
    const formData = this.buildFormData(org, logoFile);
    const token = this.getToken();
    const bearerToken = token?.startsWith('Bearer ') ? token : `Bearer ${token}`;

    const headers = new HttpHeaders({
      'Authorization': bearerToken || ''
    });

    console.log('➕ [OrganisationService] POST create organisation:', org.nom);
    return this.http.post<Organisation>(this.apiUrl, formData, {
      headers,
      withCredentials: false
    });
  }

  /**
   * ✅ PUT - Mettre à jour une organisation
   */
  update(id: string | number, org: Organisation, logoFile?: File): Observable<Organisation> {
    const formData = this.buildFormData(org, logoFile);
    const token = this.getToken();
    const bearerToken = token?.startsWith('Bearer ') ? token : `Bearer ${token}`;

    const headers = new HttpHeaders({
      'Authorization': bearerToken || ''
    });

    console.log('✏️ [OrganisationService] PUT update organisation:', id);
    return this.http.put<Organisation>(`${this.apiUrl}/${String(id)}`, formData, {
      headers,
      withCredentials: false
    });
  }

  /**
   * ✅ DELETE - Supprimer une organisation
   */
  delete(id: string | number): Observable<void> {
    console.log('🗑️ [OrganisationService] DELETE organisation:', id);
    return this.http.delete<void>(`${this.apiUrl}/${String(id)}`, this.getHttpOptions());
  }

  // ========================================
  // ✅ ACTIONS ADMIN
  // ========================================

  /**
   * ✅ POST - Valider une organisation
   */
  validateOrganisation(id: string | number, reason?: string): Observable<Organisation> {
    console.log('✅ [OrganisationService] VALIDATE organisation:', id);
    return this.http.post<Organisation>(
      `${this.adminUrl}/${String(id)}/validate`,
      reason || '',
      this.getHttpOptions()
    );
  }

  /**
   * ✅ POST - Rejeter une organisation
   */
  rejectOrganisation(id: string | number, reason: string): Observable<Organisation> {
    console.log('❌ [OrganisationService] REJECT organisation:', id);
    return this.http.post<Organisation>(
      `${this.adminUrl}/${String(id)}/reject`,
      reason,
      this.getHttpOptions()
    );
  }

  /**
   * ✅ POST - Suspendre une organisation
   */
  suspendOrganisation(id: string | number, reason: string): Observable<Organisation> {
    console.log('🚫 [OrganisationService] SUSPEND organisation:', id);
    return this.http.post<Organisation>(
      `${this.adminUrl}/${String(id)}/suspend`,
      reason,
      this.getHttpOptions()
    );
  }

  /**
   * ✅ POST - Réactiver une organisation
   */
  reactivateOrganisation(id: string | number): Observable<Organisation> {
    console.log('🔄 [OrganisationService] REACTIVATE organisation:', id);
    return this.http.post<Organisation>(
      `${this.adminUrl}/${String(id)}/reactivate`,
      '',
      this.getHttpOptions()
    );
  }

  /**
   * ✅ GET - Organisations en attente
   */
  getPendingOrganisations(): Observable<Organisation[]> {
    console.log('⏳ [OrganisationService] GET pending organisations');
    return this.http.get<Organisation[]>(
      `${this.adminUrl}/pending`,
      this.getHttpOptions()
    );
  }

  // ========================================
  // HELPER - FormData
  // ========================================

  private buildFormData(org: Organisation, logoFile?: File): FormData {
    const fd = new FormData();
    fd.append('nom', org.nom ?? '');
    fd.append('description', org.description ?? '');
    fd.append('localisation', org.localisation ?? '');
    if (org.telephone != null) fd.append('telephone', org.telephone);
    if (org.siteWeb != null) fd.append('siteWeb', org.siteWeb);
    if (org.email != null) fd.append('email', org.email);
    if (org.typeFichier != null) fd.append('typeFichier', org.typeFichier);
    if (logoFile) fd.append('logo', logoFile);
    return fd;
  }
}
