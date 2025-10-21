import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
// si tu as environment.ts, remplace par: import { environment } from '../../environments/environment';

export type TypeDon = 'financier' | 'nature' | 'parrainage' | 'evenementiel';

export interface DonStats {
  financier: number;
  nature: number;
  parrainage: number;
  evenementiel: number;
}

@Injectable({ providedIn: 'root' })
export class DonService {
  // ⚠️ si tu utilises environment.apiUrl, mets: `${environment.apiUrl}/api/dons`
  private base = 'http://localhost:8080/api/dons';

  constructor(private http: HttpClient) {}

  getStats(): Observable<DonStats> {
    return this.http.get<Partial<DonStats>>(`${this.base}/stats`).pipe(
      map(s => ({
        financier: Number(s?.financier ?? 0),
        nature: Number(s?.nature ?? 0),
        parrainage: Number(s?.parrainage ?? 0),
        evenementiel: Number(s?.evenementiel ?? 0),
      })),
      catchError(err => {
        console.error('GET /api/dons/stats KO', err);
        // fallback safe: tout à zéro (pas de crash UI)
        return of({ financier: 0, nature: 0, parrainage: 0, evenementiel: 0 });
      })
    );
  }
}
