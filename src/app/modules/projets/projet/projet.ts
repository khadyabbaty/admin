import { Component, OnInit, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProjetService, Activite, ActiviteStats } from '../../../services/projet';

@Component({
  selector: 'app-projet',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './projet.html',
  styleUrls: ['./projet.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProjetComponent implements OnInit {
  // Données
  allActivites: Activite[] = [];
  filteredActivites: Activite[] = [];
  stats: ActiviteStats = { total: 0, enCours: 0, terminees: 0, suspendues: 0 };

  // États
  isLoading = false;
  selectedActivite?: Activite;
  showDetailModal = false;

  // Filtres
  searchQuery = '';
  currentFilter: 'all' | 'EN_COURS' | 'TERMINE' | 'SUSPENDUE' = 'all';
  selectedType: 'all' | string = 'all';

  constructor(
    private projetService: ProjetService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadActivites();
  }

  // ========================================
  // 📋 CHARGER LES PROJETS
  // ========================================

  loadActivites(): void {
    this.isLoading = true;
    this.cdr.markForCheck();

    this.projetService.getAllActivites().subscribe({
      next: (activites) => {
        this.allActivites = activites;
        console.log('✅ Projets chargés:', activites.length);

        this.stats = this.projetService.calculerStats(activites);
        this.applyFilters();

        this.isLoading = false;
        this.cdr.markForCheck();
      },
      error: (err) => {
        console.error('❌ Erreur lors du chargement:', err);
        this.isLoading = false;
        this.cdr.markForCheck();
      }
    });
  }

  // ========================================
  // 🔍 FILTRAGE
  // ========================================

  filterByStatus(status: 'all' | 'EN_COURS' | 'TERMINE' | 'SUSPENDUE'): void {
    this.currentFilter = status;
    this.applyFilters();
    this.cdr.markForCheck();
  }

  applyFilters(): void {
    let filtered = this.allActivites;

    // Filtrer par statut
    if (this.currentFilter !== 'all') {
      filtered = filtered.filter(a => a.statut === this.currentFilter);
    }

    // Filtrer par type
    if (this.selectedType !== 'all') {
      filtered = filtered.filter(a => a.typeActivite === this.selectedType);
    }

    // Filtrer par recherche
    if (this.searchQuery.trim()) {
      const q = this.searchQuery.toLowerCase();
      filtered = filtered.filter(a =>
        a.titre.toLowerCase().includes(q) ||
        a.description?.toLowerCase().includes(q) ||
        a.organisationNom.toLowerCase().includes(q)
      );
    }

    this.filteredActivites = filtered;
    this.cdr.markForCheck();
  }

  resetFilters(): void {
    this.searchQuery = '';
    this.currentFilter = 'all';
    this.selectedType = 'all';
    this.applyFilters();
    this.cdr.markForCheck();
  }

  onSearchChange(): void {
    this.applyFilters();
  }

  // ========================================
  // 👁️ MODAL DÉTAIL
  // ========================================

  openDetailModal(activite: Activite): void {
    this.selectedActivite = activite;
    this.showDetailModal = true;
    this.cdr.markForCheck();
  }

  closeDetailModal(): void {
    this.showDetailModal = false;
    this.selectedActivite = undefined;
    this.cdr.markForCheck();
  }

  // ========================================
  // 🏷️ HELPERS
  // ========================================

  getStatusLabel(statut?: string): string {
    switch (statut) {
      case 'EN_COURS':
        return '⏳ En cours';
      case 'TERMINE':
        return '✅ Terminé';
      case 'SUSPENDUE':
        return '🚫 Suspendu';
      case 'ANNULEE':
        return '❌ Annulé';
      default:
        return 'Inconnu';
    }
  }

  getTypeLabel(type?: string): string {
    switch (type) {
      case 'GENERAL':
        return 'Général';
      case 'FINANCEMENT':
        return '💰 Financement';
      case 'COLLECTE':
        return '📦 Collecte';
      case 'FORMATION':
        return '📚 Formation';
      default:
        return type || 'Général';
    }
  }

  getImageUrl(imageName?: string): string {
    return this.projetService.getImageUrl(imageName);
  }

  formatDate(date?: string): string {
    return this.projetService.formatDate(date || '');
  }

  getProgressPercentage(activite: Activite): number {
    if (activite.typeActivite !== 'FINANCEMENT' || !activite.montantFinancier) {
      return 0;
    }
    // À adapter selon vos données de dons
    return 45; // exemple
  }

  trackByActiviteId(index: number, activite: Activite): string {
    return activite.id;
  }

  // ========================================
  // 🖼️ GESTION DES IMAGES
  // ========================================

  onImageError(event: Event): void {
    const imgElement = event.target as HTMLImageElement;
    if (imgElement) {
      imgElement.src = this.projetService.getImageUrl();
    }
  }
  
}