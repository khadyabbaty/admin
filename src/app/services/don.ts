import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, forkJoin } from 'rxjs';
import { map, catchError, switchMap } from 'rxjs/operators';

export type TypeDon = 'financier' | 'nature' | 'parrainage' | 'evenementiel';

export interface DonStats {
  financier: number;
  nature: number;
  parrainage: number;
  evenementiel: number;
}

export interface DonDetail {
  nom: string;
  date: string;
  typeDon: string;
  montant?: number;
  details?: string;
}

export interface DonActiviteResponse {
  id: string;
  titre: string;
  description: string;
  montantRecolte: number;
  nombreDonateurs: number;
  donateurs: DonDetail[];
}

@Injectable({ providedIn: 'root' })
export class DonService {
  private base = 'http://localhost:8080/api/dons';
  private activitesBase = 'http://localhost:8080/api/activites';

  constructor(private http: HttpClient) {}

  /**
   * Récupère les statistiques en comptant les dons de toutes les activités
   * Utilise les endpoints existants: /api/activites/all et /api/dons/activite/{id}
   */
  getStatsOptimized(): Observable<DonStats> {
    console.log('📊 [DonService] Récupération des statistiques...');

    // Étape 1: Récupérer toutes les activités
    return this.http.get<any[]>(`${this.activitesBase}/all`).pipe(
      switchMap(activites => {
        console.log(`✅ ${activites?.length || 0} activités trouvées`);

        // Si aucune activité, retourner des stats vides
        if (!activites || activites.length === 0) {
          return of({ financier: 0, nature: 0, parrainage: 0, evenementiel: 0 });
        }

        // Étape 2: Récupérer les dons de chaque activité en parallèle
        const donsRequests = activites.map(activite =>
          this.getDonsByActivite(activite.id)
        );

        // Étape 3: Attendre toutes les réponses
        return forkJoin(donsRequests).pipe(
          map(responses => {
            const stats: DonStats = {
              financier: 0,
              nature: 0,
              parrainage: 0,
              evenementiel: 0
            };

            // Étape 4: Compter les dons par type
            responses.forEach(response => {
              if (response.donateurs && Array.isArray(response.donateurs)) {
                response.donateurs.forEach((don: DonDetail) => {
                  const type = don.typeDon?.toUpperCase();
                  
                  switch(type) {
                    case 'FINANCIER':
                      stats.financier++;
                      break;
                    case 'NATURE':
                      stats.nature++;
                      break;
                    case 'PARRAINAGE':
                      stats.parrainage++;
                      break;
                    case 'EVENEMENTIEL':
                      stats.evenementiel++;
                      break;
                  }
                });
              }
            });

            console.log('✅ Statistiques calculées:', stats);
            return stats;
          })
        );
      }),
      catchError(err => {
        console.error('❌ [DonService] Erreur lors du calcul des stats:', err);
        return of({ financier: 0, nature: 0, parrainage: 0, evenementiel: 0 });
      })
    );
  }

  /**
   * Récupère les dons d'une activité spécifique
   */
  getDonsByActivite(activiteId: string): Observable<DonActiviteResponse> {
    return this.http.get<DonActiviteResponse>(`${this.base}/activite/${activiteId}`).pipe(
      map(response => {
        // S'assurer que la structure est correcte
        return {
          id: response.id || activiteId,
          titre: response.titre || '',
          description: response.description || '',
          montantRecolte: response.montantRecolte || 0,
          nombreDonateurs: response.nombreDonateurs || 0,
          donateurs: response.donateurs || []
        };
      }),
      catchError(err => {
        console.warn(`⚠️ Erreur pour activité ${activiteId}:`, err);
        return of({
          id: activiteId,
          titre: '',
          description: '',
          montantRecolte: 0,
          nombreDonateurs: 0,
          donateurs: []
        });
      })
    );
  }

  /**
   * Récupère les statistiques détaillées pour une activité
   */
  getStatsByActivite(activiteId: string): Observable<{
    total: number;
    parType: DonStats;
  }> {
    return this.getDonsByActivite(activiteId).pipe(
      map(response => {
        const stats: DonStats = {
          financier: 0,
          nature: 0,
          parrainage: 0,
          evenementiel: 0
        };

        response.donateurs.forEach(don => {
          const type = don.typeDon?.toUpperCase();
          switch(type) {
            case 'FINANCIER': stats.financier++; break;
            case 'NATURE': stats.nature++; break;
            case 'PARRAINAGE': stats.parrainage++; break;
            case 'EVENEMENTIEL': stats.evenementiel++; break;
          }
        });

        return {
          total: response.nombreDonateurs,
          parType: stats
        };
      })
    );
  }
}