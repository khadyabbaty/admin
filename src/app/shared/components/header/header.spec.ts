import { Component, OnInit } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-header',
  templateUrl: './header.html',
  styleUrls: ['./header.scss']
})
export class HeaderComponent implements OnInit {

  titre: string = 'Admin Panel';

  constructor(private router: Router) {}

  ngOnInit(): void {
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: any) => {
        const url = event.urlAfterRedirects;

        if (url.includes('organisations')) {
          this.titre = 'Gestions Organisations';
        } else if (url.includes('utilisateurs')) {
          this.titre = 'Gestions Utilisateurs';
        } else if (url.includes('projets')) {
          this.titre = 'Gestions Projets';
        } else if (url.includes('dashboard')) {
          this.titre = 'Tableau de bord';
        } else {
          this.titre = 'Admin Panel';
        }
      });
  }
}
