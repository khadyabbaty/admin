import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Observable } from 'rxjs';
import { Router } from '@angular/router';

export interface LoginResponse {
  access_token: string;
  refresh_token: string;
}

// Pour l'enregistrement, on force toujours "ADMIN"
export interface RegisterRequest {
  username: string;
  password: string;
  email: string;
  adresse: string;
  telephone: string;
  profil: string; // toujours "ADMIN"
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private apiUrl = `${environment.apiUrl}/auth`;

  constructor(private http: HttpClient, private router: Router) {}

  // Login admin
  login(username: string, password: string): Observable<LoginResponse> {
    // JSON classique ; withCredentials ne gêne pas si tu n’as pas de cookies
    return this.http.post<LoginResponse>(
      `${this.apiUrl}/login`,
      { username, password },
      { withCredentials: true }
    );
  }

  // Register admin (profil forcé)
  register(data: RegisterRequest) {
    // On force le profil à "ADMIN" quoi qu'il arrive
    data.profil = 'ADMIN';
    return this.http.post(this.apiUrl + '/register', data, { responseType: 'text' });
  }

  // Logout et redirection vers dashboard
  logout() {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    this.router.navigate(['/dashboard']);
  }

  // Vérifie si connecté
  isLoggedIn(): boolean {
    return !!localStorage.getItem('access_token');
  }
}
