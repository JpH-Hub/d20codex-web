import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { D20Api } from './d20-api.service';

describe('D20Api', () => {
  it('fetches Spring character options, creates catalog objects and rejects HTTP errors', async () => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    const api = TestBed.inject(D20Api);
    const signal = new AbortController().signal;
    const fetchMock = vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(Response.json([{ index: 'human', name: 'Human' }, { index: 'elf', name: 'Elf' }]))
      .mockResolvedValueOnce(new Response(null, { status: 502 }));
    try {
      const options = await api.getCharacterOptions('races', signal);
      expect(fetchMock).toHaveBeenCalledWith('http://localhost:8080/api/dnd/races', { signal });
      expect(options.map(option => option.name)).toEqual(['Elf', 'Human']);
      await expect(api.getCharacterOptions('classes', signal)).rejects.toThrow('HTTP 502');
      expect(fetchMock).toHaveBeenLastCalledWith('http://localhost:8080/api/dnd/classes', { signal });
    } finally {
      fetchMock.mockRestore();
    }
  });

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

  it('uses the current Spring inventory, equipment detail and export contracts', () => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    const api = TestBed.inject(D20Api);
    const http = TestBed.inject(HttpTestingController);
    api.getCharacter(4).subscribe();
    http.expectOne('http://localhost:8080/api/characters/4').flush({});
    api.getEquipmentDetail('longsword').subscribe();
    http.expectOne('http://localhost:8080/api/dnd/equipment/longsword').flush({});
    api.getInventory(4).subscribe();
    http.expectOne('http://localhost:8080/api/characters/4/inventory-items').flush([]);
    api.addInventoryItem(4, 'longsword').subscribe();
    const add = http.expectOne('http://localhost:8080/api/characters/4/inventory-items');
    expect(add.request.method).toBe('POST');
    expect(add.request.body).toEqual({ externalId: 'longsword' });
    add.flush({});
    api.updateEquipped(4, 9, true).subscribe();
    const equip = http.expectOne('http://localhost:8080/api/characters/4/inventory-items/9/equipped');
    expect(equip.request.method).toBe('PUT');
    expect(equip.request.body).toEqual({ equipped: true });
    equip.flush({});
    api.exportCharacter(4).subscribe();
    const exportRequest = http.expectOne('http://localhost:8080/api/characters/4/export');
    expect(exportRequest.request.responseType).toBe('blob');
    exportRequest.flush(new Blob(['{}'], { type: 'application/json' }));
    http.verify();
  });
});
