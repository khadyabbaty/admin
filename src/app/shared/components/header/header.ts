import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-header',
  standalone: true,
  templateUrl: './header.html',
  styleUrls: ['./header.scss']
})
export class Header implements OnInit {
  titre: string = '';

  constructor(private router: Router, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: NavigationEnd) => {
        const url = event.urlAfterRedirects;

        if (url.includes('organisations')) this.titre = 'Gestions Organisations';
        else if (url.includes('donateurs')) this.titre = 'Gestions Donateurs';
        else if (url.includes('projets')) this.titre = 'Gestions Projets';
        else if (url.includes('dashboard')) this.titre = 'Tableau de bord';
        else this.titre = 'Admin Panel';

        // Forcer Angular à détecter les changements
        this.cdr.detectChanges();
      });
  }
}
