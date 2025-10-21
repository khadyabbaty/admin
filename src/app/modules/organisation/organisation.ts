import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Organisation, OrganisationService } from './organisation-services';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-organisation',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './organisation.html',
  styleUrls: ['./organisation.scss'],
})
export class OrganisationComponent implements OnInit {
  allOrganisations: Organisation[] = [];
  pageOrganisations: Organisation[] = [];
  nonVerifieOrganisations: Organisation[] = [];

  selectedOrganisation?: Organisation;
  logoFile?: File;
  logoPreview?: string;

  isEditing = false;
  showModal = false;
  isLoading = false;
  afficherNotifications = false;

  rechercheNom = '';
  currentPage = 1;
  pageSize = 6;
  totalPages = 1;

  readonly API_BASE = (environment.apiUrl || '').replace(/\/+$/, '');
  readonly defaultLogo =
    'data:image/svg+xml;utf8,' +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="300">
        <rect width="100%" height="100%" fill="#e5e7eb"/>
        <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle"
              font-family="Arial" font-size="22" fill="#6b7280">Logo indisponible</text>
      </svg>`
    );
  readonly MAX_FILE_MB = 10;


   constructor(private orgService: OrganisationService, private router: Router) {}

  ngOnInit(): void { this.loadOrganisations(); }

  loadOrganisations(): void {
    try {
      this.orgService.getAll().subscribe({
        next: (data) => {
          this.allOrganisations = data ?? [];
          this.nonVerifieOrganisations = this.allOrganisations.filter(o => !o.statutVerifie);
          this.totalPages = Math.ceil(this.allOrganisations.length / this.pageSize) || 1;
          this.setPage(1);
        },
        error: (err) => {
          console.error('Erreur lors du chargement des organisations:', err);
          if (err?.status === 401 || err?.status === 403) {
            alert('Non authentifié(e) ou session expirée. Connecte-toi.');
            this.router.navigate(['/login']);
          }
        },
      });
    } catch (e: any) {
      // cas où aucun token n’a été trouvé (throw dans authOpts)
      alert('Non authentifié(e). Connecte-toi.');
      this.router.navigate(['/login']);
    }
  }

  // UI helpers
  toggleNotifications(): void {
    this.afficherNotifications = !this.afficherNotifications;
  }

  openAddModal(): void {
    this.selectedOrganisation = {
      nom: '',
      description: '',
      localisation: '',
      statutVerifie: false,
    };
    this.isEditing = false;
    this.logoPreview = undefined;
    this.logoFile = undefined;
    this.showModal = true;
  }

  openEditModal(org: Organisation): void {
    this.selectedOrganisation = { ...org };
    this.isEditing = true;
    this.logoFile = undefined;
    this.logoPreview = org.logo
      ? `${this.API_BASE}/uploads/logos/${encodeURIComponent(org.logo)}`
      : undefined;
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
    this.selectedOrganisation = undefined;
    this.logoFile = undefined;
    this.logoPreview = undefined;
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    if (!file.type || !file.type.startsWith('image/')) {
      alert('Le fichier sélectionné n’est pas une image.');
      return;
    }
    if (file.size > this.MAX_FILE_MB * 1024 * 1024) {
      alert(`Image trop lourde (> ${this.MAX_FILE_MB} MB).`);
      return;
    }

    this.logoFile = file;

    const reader = new FileReader();
    reader.onload = () => (this.logoPreview = reader.result as string);
    reader.readAsDataURL(file);
  }

  removeLogoPreview(): void {
    this.logoFile = undefined;
    this.logoPreview = undefined;
  }

  onImgError(e: Event): void {
    (e.target as HTMLImageElement).src = this.defaultLogo;
  }

  getLogoUrl(org: Organisation): string {
    return org.logo
      ? `${this.API_BASE}/uploads/logos/${encodeURIComponent(org.logo)}`
      : this.defaultLogo;
  }


  // CRUD
  saveOrganisation(): void {
    if (!this.selectedOrganisation) return;
    this.isLoading = true;

    const payload: Organisation = {
      ...this.selectedOrganisation,
      statutVerifie: !!this.selectedOrganisation.statutVerifie,
    };

    const req$ =
      this.isEditing && payload.id != null
        ? this.orgService.update(payload.id, payload, this.logoFile)
        : this.orgService.create(payload, this.logoFile);

    req$.subscribe({
      next: () => {
        this.loadOrganisations();
        this.closeModal();
        this.isLoading = false;
      },
      error: (err) => {
        console.error(err);
        this.isLoading = false;
        if (err?.status === 401 || err?.status === 403) {
          alert('Session expirée ou non authentifié(e). Merci de vous reconnecter.');
          this.router.navigate(['/login']);
        }
      },
    });
  }

  deleteOrganisation(id?: string | number): void {
    if (id == null) return;
    if (!confirm('Voulez-vous vraiment supprimer cette organisation ?')) return;
    this.orgService.delete(id).subscribe({
      next: () => this.loadOrganisations(),
      error: (err) => console.error(err),
    });
  }

  validerOrganisation(org: Organisation): void {
    if (org.id == null) return;
    const updated: Organisation = { ...org, statutVerifie: true };
    this.orgService.update(org.id, updated).subscribe({
      next: () => this.loadOrganisations(),
      error: (err) => console.error(err),
    });
  }

  rejeterOrganisation(org: Organisation): void {
    if (org.id == null) return;
    this.deleteOrganisation(org.id);
  }

  // Recherche + pagination
  filtrerEtTrierOrganisations(): void {
    let filtered = this.allOrganisations;
    if (this.rechercheNom) {
      const q = this.rechercheNom.toLowerCase();
      filtered = filtered.filter((o) => (o.nom ?? '').toLowerCase().includes(q));
    }
    this.totalPages = Math.ceil(filtered.length / this.pageSize) || 1;
    this.setPage(1, filtered);
  }

  reinitialiserFiltres(): void {
    this.rechercheNom = '';
    this.setPage(1, this.allOrganisations);
  }

  setPage(page: number, data?: Organisation[]): void {
    const list = data || this.allOrganisations;
    const max = Math.max(1, Math.ceil(list.length / this.pageSize));
    if (page < 1) page = 1;
    if (page > max) page = max;

    this.currentPage = page;
    this.totalPages = max;
    const start = (page - 1) * this.pageSize;
    this.pageOrganisations = list.slice(start, start + this.pageSize);
  }

  getPageNumbers(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  // trackBy utilisés par le template
  trackByPageNumber(_: number, page: number): number { return page; }
  trackByOrgId(index: number, org: Organisation): string | number { return org.id ?? index; }
}
