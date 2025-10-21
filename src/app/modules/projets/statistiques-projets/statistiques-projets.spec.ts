import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StatistiquesProjets } from './statistiques-projets';

describe('StatistiquesProjets', () => {
  let component: StatistiquesProjets;
  let fixture: ComponentFixture<StatistiquesProjets>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StatistiquesProjets]
    })
    .compileComponents();

    fixture = TestBed.createComponent(StatistiquesProjets);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
