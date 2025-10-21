import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../auth';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './login.html',
  styleUrls: ['./login.scss']
})
export class Login {
  username: string = '';
  password: string = '';
  error: string = '';

  constructor(private authService: AuthService, private router: Router) {}

  login() {
  this.authService.login(this.username, this.password).subscribe({
    next: (res) => {
      // ✅ récupère les clés possibles sans changer tes types
      const at = (res as any)?.access_token ?? (res as any)?.token ?? '';
      const rt = (res as any)?.refresh_token ?? (res as any)?.refreshToken ?? '';

      // ✅ stocke proprement (pas de "null"/"undefined")
      if (at && at !== 'null' && at !== 'undefined') {
        localStorage.setItem('access_token', at);
      } else {
        localStorage.removeItem('access_token');
      }

      if (rt && rt !== 'null' && rt !== 'undefined') {
        localStorage.setItem('refresh_token', rt);
      } else {
        localStorage.removeItem('refresh_token');
      }

      // Redirection vers le dashboard
      this.router.navigate(['/dashboard']);
    },
    error: () => {
      this.error = 'Nom d’utilisateur ou mot de passe incorrect';
    }
  });
}

}
