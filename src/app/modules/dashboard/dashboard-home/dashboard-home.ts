import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { ChartData, ChartOptions } from 'chart.js';
import { NgChartsModule } from 'ng2-charts'; // ← remplacer NgChartsModule

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [NgChartsModule, CommonModule],
  templateUrl: './dashboard-home.html',
  styleUrls: ['./dashboard-home.scss']
})
export class DashboardHomeComponent {

  // Données des cartes
  stats = [
    { title: 'Vues Totales', value: 1200, icon: 'bi-eye', color: 'primary' },
    { title: 'Total Dons (MRU)', value: 8500, icon: 'bi-cash-stack', color: 'success' },
    { title: 'Projets', value: 45, icon: 'bi-kanban', color: 'info' },
    { title: 'Utilisateurs', value: 320, icon: 'bi-people', color: 'warning' }
  ];

  revenusData: ChartData<'line'> = {
    labels: ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil'],
    datasets: [
      { label: 'Revenus (MRU)', data: [500, 700, 800, 650, 900, 1100, 1300], borderColor: '#007bff', backgroundColor: 'rgba(0,123,255,0.2)', fill: true },
      { label: 'Dons', data: [50, 60, 55, 70, 80, 90, 100], borderColor: '#28a745', backgroundColor: 'rgba(40,167,69,0.2)', fill: true }
    ]
  };

  revenusOptions: ChartOptions<'line'> = {
    responsive: true,
    plugins: { legend: { position: 'bottom' } }
  };

  projetsData: ChartData<'bar'> = {
    labels: ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'],
    datasets: [
      { label: 'Projets publiés', data: [2, 3, 1, 4, 2, 5, 3], backgroundColor: '#17a2b8' }
    ]
  };

  projetsOptions: ChartOptions<'bar'> = {
    responsive: true,
    plugins: { legend: { display: false } }
  };

  donsData: ChartData<'pie'> = {
    labels: ['Financier', 'Nature', 'Parrainage', 'Événementiel'],
    datasets: [
      { data: [55, 25, 15, 5], backgroundColor: ['#007bff', '#ffc107', '#28a745', '#dc3545'] }
    ]
  };

  donsOptions: ChartOptions<'pie'> = {
    responsive: true,
    plugins: { legend: { position: 'bottom' } }
  };

  topOrganisations = [
    { nom: 'Organisation A', projets: 12, dons: 3200, succes: '90%' },
    { nom: 'Organisation B', projets: 8, dons: 1500, succes: '75%' },
    { nom: 'Organisation C', projets: 15, dons: 5000, succes: '95%' }
  ];

  notifications = [
    { message: 'Organisation X en attente de validation', time: 'Il y a 2h' },
    { message: 'Nouveau projet publié : "Aide scolaire"', time: 'Il y a 5h' },
    { message: 'Dons reçus pour Organisation B', time: 'Hier' }
  ];
}
