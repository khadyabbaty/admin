import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Projet, ProjetService } from '../../../services/projet';

@Component({
  selector: 'app-detail-projet',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './detail-projet.html',
  styleUrls: ['./detail-projet.scss']
})
export class DetailProjetComponent implements OnInit {
  projetId!: number;
  projet?: Projet;
  isLoading = true;

  constructor(private route: ActivatedRoute, private projetService: ProjetService) {}

  ngOnInit() {
    this.projetId = Number(this.route.snapshot.paramMap.get('id'));
    const orgIdCible = this.route.snapshot.queryParamMap.get('orgId') || undefined; // 👈 optionnel
    this.loadProjet(orgIdCible);
  }

  loadProjet(orgIdForAdmin?: string) {
    this.isLoading = true;

  }
}
