import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { User, UserService } from './user-service';
import { finalize, switchMap } from 'rxjs/operators';

@Component({
  selector: 'app-profil',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './profil.html',
  styleUrls: ['./profil.scss']
})
export class Profil implements OnInit {
  user: User = {
    id: null, username: '', email: null, adresse: null, telephone: null,
    profil: null, orgId: null, roles: null
  };

  loading = true;
  error = '';

  photoFile: File | null = null;
  photoPreview: string | null = null;

  // Édition
  editMode = false;
  submitting = false;
  form = { email: '', adresse: '', telephone: '', profil: '' };

  constructor(private userService: UserService, private router: Router) {}

  ngOnInit(): void {
    this.userService.getProfile()
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: (data) => {
          this.user = data;
          this.resetForm();
        },
        error: (err: any) => {
          console.error('[Profil] getProfile error', err);
          this.error = err?.message || 'Impossible de charger le profil.';
          if (err?.status === 401) this.router.navigate(['/login']);
        }
      });
  }

  // Edition
  startEdit() { this.editMode = true; this.resetForm(); }
  cancelEdit() { if (!this.submitting) { this.editMode = false; this.resetForm(); } }

  private resetForm() {
    this.form = {
      email: this.user.email ?? '',
      adresse: this.user.adresse ?? '',
      telephone: this.user.telephone ?? '',
      profil: this.user.profil ?? '',
    };
  }


  logout(): void {
    try { localStorage.removeItem('access_token'); } catch {}
    try { sessionStorage.removeItem('access_token'); } catch {}
    try { localStorage.removeItem('refresh_token'); } catch {}
    try { localStorage.removeItem('orgId'); } catch {}
    this.router.navigate(['/login']);
  }
   onPhotoSelected(e: Event) {
    const input = e.target as HTMLInputElement;
    const f = input.files?.[0] || null;
    this.photoFile = null;
    this.photoPreview = null;
    if (!f) return;

    if (!f.type.startsWith('image/')) { this.error = 'Format non supporté'; return; }
    const MAX = 5 * 1024 * 1024;
    if (f.size > MAX) { this.error = 'Image > 5 Mo'; return; }

    this.photoFile = f;
    const reader = new FileReader();
    reader.onload = () => this.photoPreview = String(reader.result || '');
    reader.readAsDataURL(f);
  }

  saveProfile() {
    if (this.submitting) return;
    this.error = '';
    this.submitting = true;

    const doUpdate = () => this.userService.updateProfile({
      email: this.form.email?.trim() || null,
      adresse: this.form.adresse?.trim() || null,
      telephone: this.form.telephone?.trim() || null,
      // si l’upload a renvoyé une URL, this.user.profil est déjà à jour
      profil: this.form.profil?.trim() || this.user.profil || null,
    });

    // s’il y a un fichier, on upload d’abord, puis on met à jour le reste
    const flow$ = this.photoFile
      ? this.userService.uploadProfilePhoto(this.photoFile).pipe(
          switchMap((u) => { this.user = u; this.form.profil = u.profil || ''; return doUpdate(); })
        )
      : doUpdate();

    flow$.pipe(finalize(() => (this.submitting = false)))
      .subscribe({
        next: (updated) => {
          this.user = updated;
          this.editMode = false;
          this.photoFile = null;
          this.photoPreview = null;
          this.resetForm();
          alert('Profil mis à jour ✅');
        },
        error: (e) => {
          console.error('[Profil] update error', e);
          this.error = e?.message || 'Mise à jour impossible.';
        }
      });
  }
}
