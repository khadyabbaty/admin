import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DonService, DonStats, TypeDon } from '../../../services/don';


interface DonCarte {
  label: string;
  color: string;   // nom de couleur bootstrap
  icon: string;    // classe bootstrap-icons
  type: TypeDon;
}

@Component({
  selector: 'app-donateur',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './donateur.html',
  styleUrls: ['./donateur.scss']
})
export class DonateurComponent implements OnInit, OnDestroy {

  // Valeurs réelles
  dons: Record<TypeDon, number> = {
    financier: 0,
    nature: 0,
    parrainage: 0,
    evenementiel: 0
  };

  // Valeurs affichées (animées)
  donsAffichage: Record<TypeDon, number> = {
    financier: 0,
    nature: 0,
    parrainage: 0,
    evenementiel: 0
  };

  // Badge +N temporaire
  plusBadge: Record<TypeDon, number | null> = {
    financier: null,
    nature: null,
    parrainage: null,
    evenementiel: null
  };

  loading = false;
  private rafIds: number[] = [];

  cartes: DonCarte[] = [
    { label: 'Financier',    color: 'primary',  icon: 'bi-cash-stack',     type: 'financier' },
    { label: 'Nature',       color: 'success',  icon: 'bi-tree',           type: 'nature' },
    { label: 'Parrainage',   color: 'info',     icon: 'bi-people',         type: 'parrainage' },
    { label: 'Événementiel', color: 'warning',  icon: 'bi-calendar-event', type: 'evenementiel' }
  ];

  constructor(private donService: DonService) {}

  ngOnInit(): void {
    // Premier chargement (anime depuis 0 vers la valeur réelle)
    console.log('🚀 Initialisation du composant Donateur');
    this.loadStats(false);

    // Optionnel: Rafraîchir automatiquement toutes les 30 secondes
    // setInterval(() => this.loadStats(true), 30000);
  }

  ngOnDestroy(): void {
    // Nettoyer les animations en cours
    this.rafIds.forEach(id => cancelAnimationFrame(id));
  }

  /** Récupère les stats backend et anime les compteurs */
  loadStats(incremental = true): void {
    this.loading = true;

    // Utiliser la version optimisée
    this.donService.getStatsOptimized().subscribe({
      next: (stats: DonStats) => {
        console.log('📊 Stats reçues:', stats);
        this.loading = false;

        (Object.keys(stats) as TypeDon[]).forEach(type => {
          const ancienneValeur = this.dons[type];
          const nouvelleValeur = stats[type];
          const valeurDepart = incremental ? (this.donsAffichage[type] ?? ancienneValeur) : 0;
          const delta = nouvelleValeur - ancienneValeur;

          // Afficher le badge +N si augmentation
          if (delta > 0) {
            this.plusBadge[type] = delta;
            setTimeout(() => (this.plusBadge[type] = null), 900);
          }

          this.dons[type] = nouvelleValeur;
          this.animateCount(type, valeurDepart, nouvelleValeur, incremental ? 600 : 800);
        });
      },
      error: (err) => {
        console.error('❌ Erreur lors du chargement des stats:', err);
        this.loading = false;
      }
    });
  }

  /** Anime le compteur de 'from' vers 'to' en 'duration' ms */
  private animateCount(type: TypeDon, from: number, to: number, duration = 800): void {
    const start = performance.now();
    const diff = to - from;

    if (diff === 0) {
      this.donsAffichage[type] = to;
      return;
    }

    const step = (timestamp: number) => {
      const elapsed = timestamp - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // easeOutCubic
      this.donsAffichage[type] = Math.round(from + diff * eased);

      if (progress < 1) {
        const id = requestAnimationFrame(step);
        this.rafIds.push(id);
      } else {
        this.donsAffichage[type] = to;
      }
    };

    const id = requestAnimationFrame(step);
    this.rafIds.push(id);
  }

  /** Simule l'arrivée d'un nouveau don (pour tests ou WebSocket) */
  onNewDon(type: TypeDon, montant: number): void {
    const ancien = this.dons[type] ?? 0;
    const nouveau = ancien + montant;

    this.plusBadge[type] = montant;
    setTimeout(() => (this.plusBadge[type] = null), 900);

    const actuelAff = this.donsAffichage[type] ?? ancien;
    this.dons[type] = nouveau;
    this.animateCount(type, actuelAff, nouveau, 700);
  }

  /** Rafraîchit manuellement les stats */
  rafraichir(): void {
    this.loadStats(true);
  }
}
