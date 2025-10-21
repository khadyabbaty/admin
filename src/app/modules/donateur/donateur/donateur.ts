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

  // valeurs "réelles"
  dons: Record<TypeDon, number> = { financier: 0, nature: 0, parrainage: 0, evenementiel: 0 };

  // valeurs affichées (animées)
  donsAffichage: Record<TypeDon, number> = { financier: 0, nature: 0, parrainage: 0, evenementiel: 0 };

  // badge +N temporaire
  plusBadge: Record<TypeDon, number | null> = { financier: null, nature: null, parrainage: null, evenementiel: null };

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
    // 1er chargement (anime depuis 0 vers la valeur réelle)
    this.loadStats(false);
  }

  ngOnDestroy(): void {
    this.rafIds.forEach(id => cancelAnimationFrame(id));
  }

  /** Récupère les stats back et anime les compteurs */
  loadStats(incremental = true) {
    this.loading = true;
    this.donService.getStats().subscribe({
      next: (stats: DonStats) => {
        this.loading = false;
        (Object.keys(stats) as TypeDon[]).forEach(k => {
          const old = this.dons[k];
          const next = stats[k];
          const from = incremental ? (this.donsAffichage[k] ?? old) : 0;
          const delta = next - old;

          if (delta > 0) {
            this.plusBadge[k] = delta;
            setTimeout(() => (this.plusBadge[k] = null), 900);
          }

          this.dons[k] = next;
          this.animateCount(k, from, next, incremental ? 600 : 800);
        });
      },
      error: _ => { this.loading = false; }
    });
  }

  // anime de 'from' vers 'to' en 'duration' ms
  animateCount(type: TypeDon, from: number, to: number, duration = 800) {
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

  // si de nouveaux dons arrivent côté UI (ex: via websocket), tu peux appeler ceci
  onNewDon(type: TypeDon, montant: number) {
    const ancien = this.dons[type] ?? 0;
    const nouveau = ancien + montant;

    this.plusBadge[type] = montant;
    setTimeout(() => (this.plusBadge[type] = null), 900);

    const actuelAff = this.donsAffichage[type] ?? ancien;
    this.dons[type] = nouveau;
    this.animateCount(type, actuelAff, nouveau, 700);
  }
}
