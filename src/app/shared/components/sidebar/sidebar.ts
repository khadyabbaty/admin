// sidebar.ts
import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule} from '@angular/common';

interface NavItem {
  label: string;
  icon: string;
  route: string;
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterModule, CommonModule],
  templateUrl: './sidebar.html',
  styleUrls: ['./sidebar.scss']

})
export class Sidebar {
  isCollapsed = false;

  navItems: NavItem[] = [
  { label: 'Tableau de bord', icon: 'bi-house', route: '/dashboard' },
  { label: 'Donateurs', icon: 'bi-people', route: '/dashboard/donateurs' },
  { label: 'Organisations', icon: 'bi-building', route: '/dashboard/organisations' },
  { label: 'Projets', icon: 'bi-folder', route: '/dashboard/projets' },
  { label: 'Profil', icon: 'bi-person', route: '/dashboard/profil' },
];



  toggleSidebar() {
    this.isCollapsed = !this.isCollapsed;
  }
}
