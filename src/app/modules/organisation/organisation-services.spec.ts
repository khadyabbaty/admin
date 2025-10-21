import { TestBed } from '@angular/core/testing';

import { OrganisationServices } from './organisation-services';

describe('OrganisationServices', () => {
  let service: OrganisationServices;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(OrganisationServices);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
