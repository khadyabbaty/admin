import { Component, OnInit, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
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
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class OrganisationComponent implements OnInit {
  allOrganisations: Organisation[] = [];
  filteredOrganisations: Organisation[] = [];
  pageOrganisations: Organisation[] = [];

  // ✅ Organisations par statut
  pendingOrganisations: Organisation[] = [];
  validatedOrganisations: Organisation[] = [];
  rejectedOrganisations: Organisation[] = [];
  suspendedOrganisations: Organisation[] = [];

  selectedOrganisation?: Organisation;
  logoFile?: File;
  logoPreview?: string;
  rejectReason = '';
  suspendReason = '';

  isEditing = false;
  showModal = false;
  showDetailModal = false;
  showRejectModal = false;
  showSuspendModal = false;
  isLoading = false;
  afficherNotifications = false;

  rechercheNom = '';
  currentFilter: string = 'all';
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

  constructor(
    private orgService: OrganisationService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadOrganisations();
  }

  // ========================================
  // 📋 LOAD ORGANISATIONS
  // ========================================

  loadOrganisations(): void {
    try {
      this.orgService.getAll().subscribe({
        next: (data) => {
          this.allOrganisations = data ?? [];
          console.log('✅ Données reçues:', data);

          // ✅ Initialiser les statuts par défaut si null
          this.allOrganisations.forEach(org => {
            if (!org.statutVerifie || org.statutVerifie === null) {
              org.statutVerifie = 'PENDING';
            }
            if (org.valide === undefined || org.valide === null) {
              org.valide = false;
            }
          });

          console.log('✅ Organisations après initialisation:', this.allOrganisations);

          // ✅ Filtrer par statut
          this.pendingOrganisations = this.allOrganisations.filter(o => o.statutVerifie === 'PENDING');
          this.validatedOrganisations = this.allOrganisations.filter(o => o.statutVerifie === 'VALIDATED');
          this.rejectedOrganisations = this.allOrganisations.filter(o => o.statutVerifie === 'REJECTED');
          this.suspendedOrganisations = this.allOrganisations.filter(o => o.statutVerifie === 'SUSPENDED');

          console.log('📊 Statistiques:');
          console.log('  Pending:', this.pendingOrganisations.length);
          console.log('  Validated:', this.validatedOrganisations.length);
          console.log('  Rejected:', this.rejectedOrganisations.length);
          console.log('  Suspended:', this.suspendedOrganisations.length);

          this.totalPages = Math.ceil(this.allOrganisations.length / this.pageSize) || 1;

          // ✅ Appliquer les filtres actuels
          this.applyFilters();
          this.cdr.markForCheck();
        },
        error: (err) => {
          console.error('❌ Erreur API:', err);
          this.cdr.markForCheck();
        },
      });
    } catch (e) {
      console.error('❌ Exception:', e);
      alert('Non authentifié(e). Connecte-toi.');
      this.router.navigate(['/login']);
    }
  }

  // ========================================
  // 🔍 FILTERING
  // ========================================

  filterByStatus(status: string): void {
    this.currentFilter = status;
    this.rechercheNom = '';
    this.applyFilters();
    this.cdr.markForCheck();
  }

  applyFilters(): void {
    let filtered = this.allOrganisations;

    // Filtrer par statut
    if (this.currentFilter !== 'all') {
      filtered = filtered.filter(o => o.statutVerifie === this.currentFilter);
    }

    // Filtrer par nom
    if (this.rechercheNom.trim()) {
      const q = this.rechercheNom.toLowerCase();
      filtered = filtered.filter(o => (o.nom ?? '').toLowerCase().includes(q));
    }

    this.filteredOrganisations = filtered;
    this.totalPages = Math.ceil(filtered.length / this.pageSize) || 1;
    this.setPage(1);
    this.cdr.markForCheck();
  }

  filtrerEtTrierOrganisations(): void {
    this.applyFilters();
  }

  reinitialiserFiltres(): void {
    this.rechercheNom = '';
    this.currentFilter = 'all';
    this.applyFilters();
    this.cdr.markForCheck();
  }

  getSectionIcon(): string {
    const icons: { [key: string]: string } = {
      'all': 'bi-list',
      'PENDING': 'bi-hourglass-split',
      'VALIDATED': 'bi-check-circle-fill',
      'REJECTED': 'bi-x-circle-fill',
      'SUSPENDED': 'bi-ban'
    };
    return icons[this.currentFilter] || 'bi-list';
  }

  getSectionTitle(): string {
    const titles: { [key: string]: string } = {
      'all': 'Toutes les organisations',
      'PENDING': 'En attente de validation',
      'VALIDATED': 'Organisations validées',
      'REJECTED': 'Organisations rejetées',
      'SUSPENDED': 'Organisations suspendues'
    };
    return titles[this.currentFilter] || 'Organisations';
  }

  getHeaderGradient(status?: string): string {
    const gradients: { [key: string]: string } = {
      'PENDING': 'linear-gradient(135deg, #f39c12 0%, #f5b041 100%)',
      'VALIDATED': 'linear-gradient(135deg, #27ae60 0%, #2ecc71 100%)',
      'REJECTED': 'linear-gradient(135deg, #e74c3c 0%, #ec7063 100%)',
      'SUSPENDED': 'linear-gradient(135deg, #3498db 0%, #5dade2 100%)'
    };
    return gradients[status || 'PENDING'] || gradients['PENDING'];
  }

  getStatutEmoji(statut?: string): string {
    const emojis: { [key: string]: string } = {
      'PENDING': '⏳',
      'VALIDATED': '✅',
      'REJECTED': '❌',
      'SUSPENDED': '🚫'
    };
    return emojis[statut || ''] || '';
  }

  // ========================================
  // 👁️ DETAIL MODAL
  // ========================================

  openDetailModal(org: Organisation): void {
    this.selectedOrganisation = org;
    this.showDetailModal = true;
    this.cdr.markForCheck();
  }

  closeDetailModal(): void {
    this.showDetailModal = false;
    this.selectedOrganisation = undefined;
    this.cdr.markForCheck();
  }

  // ========================================
  // 📄 DOCUMENTS HELPERS
  // ========================================

  hasDocuments(): boolean {
    return !!(this.selectedOrganisation && (this.selectedOrganisation as any).documents && (this.selectedOrganisation as any).documents.length > 0);
  }

  getDocuments(): any[] {
    if (this.selectedOrganisation && (this.selectedOrganisation as any).documents) {
      return (this.selectedOrganisation as any).documents;
    }
    return [];
  }

  // ========================================
  // ✅ ACTIONS ADMIN - VALIDER
  // ========================================

  validateOrganisation(org: Organisation): void {
    if (!org.id) return;
    this.isLoading = true;
    this.cdr.markForCheck();

    this.orgService.validateOrganisation(org.id).subscribe({
      next: () => {
        alert('✅ Organisation validée');
        this.loadOrganisations();
        this.isLoading = false;
      },
      error: (err) => {
        console.error(err);
        alert('Erreur lors de la validation');
        this.isLoading = false;
        this.cdr.markForCheck();
      }
    });
  }

  // ========================================
  // ❌ ACTIONS ADMIN - REJETER
  // ========================================

  openRejectModal(org: Organisation): void {
    this.selectedOrganisation = org;
    this.rejectReason = '';
    this.showRejectModal = true;
    this.cdr.markForCheck();
  }

  confirmReject(): void {
    if (!this.selectedOrganisation?.id || !this.rejectReason.trim()) {
      alert('Veuillez entrer une raison');
      return;
    }
    this.isLoading = true;
    this.cdr.markForCheck();

    this.orgService.rejectOrganisation(this.selectedOrganisation.id, this.rejectReason).subscribe({
      next: () => {
        alert('❌ Organisation rejetée');
        this.showRejectModal = false;
        this.loadOrganisations();
        this.isLoading = false;
      },
      error: (err) => {
        console.error(err);
        alert('Erreur lors du rejet');
        this.isLoading = false;
        this.cdr.markForCheck();
      }
    });
  }

  // ========================================
  // 🚫 ACTIONS ADMIN - SUSPENDRE
  // ========================================

  openSuspendModal(org: Organisation): void {
    this.selectedOrganisation = org;
    this.suspendReason = '';
    this.showSuspendModal = true;
    this.cdr.markForCheck();
  }

  confirmSuspend(): void {
    if (!this.selectedOrganisation?.id || !this.suspendReason.trim()) {
      alert('Veuillez entrer une raison');
      return;
    }
    this.isLoading = true;
    this.cdr.markForCheck();

    this.orgService.suspendOrganisation(this.selectedOrganisation.id, this.suspendReason).subscribe({
      next: () => {
        alert('🚫 Organisation suspendue');
        this.showSuspendModal = false;
        this.loadOrganisations();
        this.isLoading = false;
      },
      error: (err) => {
        console.error(err);
        alert('Erreur lors de la suspension');
        this.isLoading = false;
        this.cdr.markForCheck();
      }
    });
  }

  // ========================================
  // 🔄 ACTIONS ADMIN - RÉACTIVER
  // ========================================

  reactivateOrganisation(org: Organisation): void {
    if (!org.id) return;
    this.isLoading = true;
    this.cdr.markForCheck();

    this.orgService.reactivateOrganisation(org.id).subscribe({
      next: () => {
        alert('🔄 Organisation réactivée');
        this.loadOrganisations();
        this.isLoading = false;
      },
      error: (err) => {
        console.error(err);
        alert('Erreur lors de la réactivation');
        this.isLoading = false;
        this.cdr.markForCheck();
      }
    });
  }

  // ========================================
  // 📋 CRUD DE BASE - AJOUTER
  // ========================================

  openAddModal(): void {
    this.selectedOrganisation = {
      nom: '',
      description: '',
      localisation: '',
      statutVerifie: 'PENDING',
      valide: false,
    };
    this.isEditing = false;
    this.logoPreview = undefined;
    this.logoFile = undefined;
    this.showModal = true;
    this.cdr.markForCheck();
  }

  // ========================================
  // ✏️ CRUD DE BASE - MODIFIER
  // ========================================

  openEditModal(org: Organisation): void {
    this.selectedOrganisation = { ...org };
    this.isEditing = true;
    this.logoFile = undefined;
    this.logoPreview = org.logo
      ? `${this.API_BASE}/uploads/logos/${encodeURIComponent(org.logo)}`
      : undefined;
    this.showModal = true;
    this.cdr.markForCheck();
  }

  closeModal(): void {
    this.showModal = false;
    this.selectedOrganisation = undefined;
    this.logoFile = undefined;
    this.logoPreview = undefined;
    this.cdr.markForCheck();
  }

  // ========================================
  // 🖼️ LOGO HANDLING
  // ========================================

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    if (!file.type || !file.type.startsWith('image/')) {
      alert('Le fichier sélectionné n\'est pas une image.');
      return;
    }
    if (file.size > this.MAX_FILE_MB * 1024 * 1024) {
      alert(`Image trop lourde (> ${this.MAX_FILE_MB} MB).`);
      return;
    }

    this.logoFile = file;
    const reader = new FileReader();
    reader.onload = () => {
      this.logoPreview = reader.result as string;
      this.cdr.markForCheck();
    };
    reader.readAsDataURL(file);
  }

  removeLogoPreview(): void {
    this.logoFile = undefined;
    this.logoPreview = undefined;
    this.cdr.markForCheck();
  }

  onImgError(e: Event): void {
    (e.target as HTMLImageElement).src = this.defaultLogo;
  }

  getLogoUrl(org: Organisation): string {
    return org.logo
      ? `${this.API_BASE}/uploads/logos/${encodeURIComponent(org.logo)}`
      : this.defaultLogo;
  }

  // ========================================
  // 💾 CRUD DE BASE - SAUVEGARDER
  // ========================================

  saveOrganisation(): void {
    if (!this.selectedOrganisation) return;
    this.isLoading = true;
    this.cdr.markForCheck();

    const req$ =
      this.isEditing && this.selectedOrganisation.id != null
        ? this.orgService.update(this.selectedOrganisation.id, this.selectedOrganisation, this.logoFile)
        : this.orgService.create(this.selectedOrganisation, this.logoFile);

    req$.subscribe({
      next: () => {
        alert('✅ Organisation sauvegardée');
        this.loadOrganisations();
        this.closeModal();
        this.isLoading = false;
      },
      error: (err) => {
        console.error(err);
        this.isLoading = false;
        alert('Erreur lors de la sauvegarde');
        this.cdr.markForCheck();
      },
    });
  }

  // ========================================
  // 🗑️ CRUD DE BASE - SUPPRIMER
  // ========================================

  deleteOrganisation(id?: string | number): void {
    if (id == null) return;
    if (!confirm('Voulez-vous vraiment supprimer cette organisation ?')) return;

    this.isLoading = true;
    this.cdr.markForCheck();

    this.orgService.delete(id).subscribe({
      next: () => {
        alert('✅ Organisation supprimée');
        this.loadOrganisations();
        this.isLoading = false;
      },
      error: (err) => {
        console.error(err);
        this.isLoading = false;
        alert('Erreur lors de la suppression');
        this.cdr.markForCheck();
      }
    });
  }

  // ========================================
  // 📄 PAGINATION
  // ========================================

  setPage(page: number, data?: Organisation[]): void {
    const list = data || this.filteredOrganisations;
    const max = Math.max(1, Math.ceil(list.length / this.pageSize));
    if (page < 1) page = 1;
    if (page > max) page = max;

    this.currentPage = page;
    this.totalPages = max;
    const start = (page - 1) * this.pageSize;
    this.pageOrganisations = list.slice(start, start + this.pageSize);
    this.cdr.markForCheck();
  }

  getPageNumbers(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  // ========================================
  // 🏷️ HELPERS
  // ========================================

  trackByPageNumber(_: number, page: number): number {
    return page;
  }

  trackByOrgId(index: number, org: Organisation): string | number {
    return org.id ?? index;
  }

  getStatutLabel(statut?: string): string {
    switch (statut) {
      case 'PENDING':
        return '⏳ En attente';
      case 'VALIDATED':
        return '✅ Validée';
      case 'REJECTED':
        return '❌ Rejetée';
      case 'SUSPENDED':
        return '🚫 Suspendue';
      default:
        return 'Inconnu';
    }
  }

  getStatutClass(statut?: string): string {
    switch (statut) {
      case 'PENDING':
        return 'badge-warning';
      case 'VALIDATED':
        return 'badge-success';
      case 'REJECTED':
        return 'badge-danger';
      case 'SUSPENDED':
        return 'badge-info';
      default:
        return 'badge-secondary';
    }
  }

  toggleNotifications(): void {
    this.afficherNotifications = !this.afficherNotifications;
    this.cdr.markForCheck();
  }
  
}
