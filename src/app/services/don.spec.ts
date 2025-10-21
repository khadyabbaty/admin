import { TestBed } from '@angular/core/testing';

import { Don } from './don';

describe('Don', () => {
  let service: Don;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Don);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
