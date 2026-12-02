import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { D20Api } from './d20-api.service';

describe('D20Api', () => {
  it('sends catalog requests directly to the Spring API', () => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    const api = TestBed.inject(D20Api);
    const http = TestBed.inject(HttpTestingController);
    api.getEquipment(' sword ').subscribe();
    const request = http.expectOne('http://localhost:8080/api/dnd/equipment?name=sword');
    expect(request.request.method).toBe('GET');
    request.flush([]);
    http.verify();
  });
});
