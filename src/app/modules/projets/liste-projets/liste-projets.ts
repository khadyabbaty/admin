import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

import { ProjetService } from '../../../services/projet';

export interface Projet {
  id: string | number;
  nom: string;
  organisation: string;
  createur?: string;
  type?: 'Financier' | 'Nature' | 'Parrainage' | 'Événementiel';
  objectif?: number | null;
  collecte?: number | null;
  statut: 'En cours' | 'Terminé' | 'À venir';
  dateDebut?: string;
  dateFin?: string;
  description?: string;
  lieux?: string;
  nombreBeneficiaires?: number;
  participants?: number;
}

@Component({
  selector: 'app-liste-projets-admin',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './liste-projets.html',
  styleUrls: ['./liste-projets.scss']
})
export class ListeProjetsComponent implements OnInit {

  projets: Projet[] = [];

  page = 1;
  limit = 10;

  searchTerm = '';
  filtreOrganisation = '';
  filtreStatut: '' | 'En cours' | 'Terminé' | 'À venir' = '';
  filtreCreateur = '';

  loading = false;
  error?: string;

  constructor(private projetService: ProjetService) {}

  ngOnInit(): void {
    this.loadProjets();
  }

  loadProjets() {
    this.loading = true;
    this.error = undefined;

    this.projetService.getProjets().subscribe({
      next: (data) => {
        this.projets = (data ?? []).slice();
        this.page = 1;
        this.loading = false;
      },
      error: (err) => {
        console.error('Erreur chargement projets:', err);
        if (err?.status === 401) this.error = 'Non authentifié(e). Connecte-toi.';
        else if (err?.status === 403) this.error = 'Accès refusé.';
        else this.error = err?.error || 'Impossible de charger les projets.';
        this.loading = false;
      }
    });
  }

  get projetsFiltres(): Projet[] {
    const term = (this.searchTerm || '').trim().toLowerCase();
    const fOrg = this.filtreOrganisation || '';
    const fUser = (this.filtreCreateur || '').trim().toLowerCase();

    return this.projets.filter(p => {
      const okSearch = !term
        || (p.nom || '').toLowerCase().includes(term)
        || (p.organisation || '').toLowerCase().includes(term)
        || (p.createur || '').toLowerCase().includes(term);

      const okOrg = !fOrg || (p.organisation || '') === fOrg;
      const okUser = !fUser || (p.createur || '').toLowerCase() === fUser;
      const okStatut = !this.filtreStatut || p.statut === this.filtreStatut;

      return okSearch && okOrg && okUser && okStatut;
    });
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.projetsFiltres.length / this.limit));
  }

  get pages(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  get projetsPage(): Projet[] {
    const start = (this.page - 1) * this.limit;
    return this.projetsFiltres.slice(start, start + this.limit);
  }

  allerAPage(pageNum: number) {
    if (pageNum >= 1 && pageNum <= this.totalPages) this.page = pageNum;
  }

  precedent() {
    if (this.page > 1) this.page--;
  }

  suivant() {
    if (this.page < this.totalPages) this.page++;
  }

  get hasFinancier(): boolean {
    return this.projets.some(p => p.type === 'Financier');
  }

  supprimerProjet(id: string | number) {
    if (!confirm('Voulez-vous vraiment supprimer ce projet ?')) return;

    this.projetService.deleteProjet(id).subscribe({
      next: () => {
        this.projets = this.projets.filter(p => String(p.id) !== String(id));
        if (this.page > this.totalPages) this.page = this.totalPages;
      },
      error: (err) => {
        console.error('Suppression échouée:', err);
        const msg =
          err?.status === 401 ? 'Non authentifié(e). Connecte-toi.' :
          err?.status === 403 ? 'Action non autorisée.' :
          (err?.error || 'Suppression échouée.');
        alert(msg);
      }
    });
  }

  get organisations(): string[] {
    const uniques = new Set(
      this.projets.map(p => (p.organisation || '').trim()).filter(Boolean)
    );
    return Array.from(uniques).sort((a, b) => a.localeCompare(b, 'fr', { sensitivity: 'base' }));
  }

  get createurs(): string[] {
    const uniques = new Set(
      this.projets.map(p => (p.createur || '').trim()).filter(Boolean)
    );
    return Array.from(uniques).sort((a, b) => a.localeCompare(b, 'fr', { sensitivity: 'base' }));
  }

  trackById = (_: number, p: Projet) => p.id;
}
