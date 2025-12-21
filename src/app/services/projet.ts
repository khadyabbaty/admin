import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';

export interface Activite {
  id: string;
  titre: string;
  description: string;
  dateDebut: string;
  dateFin?: string;
  latitude: number;
  longitude: number;
  image?: string;
  organisationId: string;
  organisationNom: string;
  statut: 'EN_COURS' | 'TERMINE' | 'SUSPENDUE' | 'ANNULEE';
  typeActivite: 'GENERAL' | 'FINANCEMENT' | 'COLLECTE' | 'FORMATION';
  montantFinancier?: number;
  lieuEvenement?: string;
  nombreBeneficiaires?: number;
}

export interface ActiviteStats {
  total: number;
  enCours: number;
  terminees: number;
  suspendues: number;
}

@Injectable({ providedIn: 'root' })
export class ProjetService {
  private baseUrl = 'http://localhost:8080/api/activites';

  constructor(private http: HttpClient) {}

  /**
   * Récupère toutes les activités (publiques)
   */
  getAllActivites(): Observable<Activite[]> {
    return this.http.get<Activite[]>(`${this.baseUrl}/all`).pipe(  // ← Changez en /all
      catchError((err: any) => {
        console.error('❌ GET /api/activites/all KO', err);
        return of([]);
      })
    );
  }

  /**
   * Récupère les activités de l'organisation connectée
   */
  getMyActivites(): Observable<Activite[]> {
    return this.http.get<Activite[]>(`${this.baseUrl}`).pipe(
      catchError(err => {
        console.error('❌ GET /api/activites KO', err);
        return of([]);
      })
    );
  }

  /**
   * Récupère une activité spécifique
   */
  getActivite(id: string): Observable<Activite> {
    return this.http.get<Activite>(`${this.baseUrl}/${id}`).pipe(
      catchError(err => {
        console.error(`❌ GET /api/activites/${id} KO`, err);
        throw err;
      })
    );
  }

  /**
   * Crée une nouvelle activité
   */
  createActivite(formData: FormData): Observable<Activite> {
    return this.http.post<Activite>(`${this.baseUrl}`, formData).pipe(
      catchError(err => {
        console.error('❌ POST /api/activites KO', err);
        throw err;
      })
    );
  }

  /**
   * Met à jour une activité
   */
  updateActivite(id: string, formData: FormData): Observable<Activite> {
    return this.http.put<Activite>(`${this.baseUrl}/${id}`, formData).pipe(
      catchError(err => {
        console.error(`❌ PUT /api/activites/${id} KO`, err);
        throw err;
      })
    );
  }

  /**
   * Change le statut d'une activité
   */
  changerStatut(id: string, statut: string): Observable<Activite> {
    return this.http.patch<Activite>(`${this.baseUrl}/${id}/statut`, { statut }).pipe(
      catchError(err => {
        console.error(`❌ PATCH /api/activites/${id}/statut KO`, err);
        throw err;
      })
    );
  }

  /**
   * Supprime une activité
   */
  deleteActivite(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`).pipe(
      catchError(err => {
        console.error(`❌ DELETE /api/activites/${id} KO`, err);
        throw err;
      })
    );
  }

  /**
   * Récupère les dons d'une activité
   */
  getDonsActivite(activiteId: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/${activiteId}/dons`).pipe(
      catchError(err => {
        console.error(`❌ GET /api/activites/${activiteId}/dons KO`, err);
        return of([]);
      })
    );
  }

  /**
   * Calcule les statistiques des activités
   */
  calculerStats(activites: Activite[]): ActiviteStats {
    return {
      total: activites.length,
      enCours: activites.filter(a => a.statut === 'EN_COURS').length,
      terminees: activites.filter(a => a.statut === 'TERMINE').length,
      suspendues: activites.filter(a => a.statut === 'SUSPENDUE').length,
    };
  }

  /**
   * Formate la date pour l'affichage
   */
  formatDate(date: string): string {
    if (!date) return '-';
    return new Date(date).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  }

  /**
   * Retourne l'URL de l'image
   */
  getImageUrl(imageName?: string): string {
    if (!imageName) {
      return 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0MDAiIGhlaWdodD0iMzAwIj48cmVjdCBmaWxsPSIjZTVlN2ViIiB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMjAiIGZpbGw9IiM2YjcyODAiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj5JbWFnZSBpbmRpc3BvbmlibGU8L3RleHQ+PC9zdmc+';
    }
    return `http://localhost:8080/uploads/activites/${encodeURIComponent(imageName)}`;
  }
}