import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Character, CharacterInput } from '../models/character';
import { CatalogEntry } from '../models/catalog-entry';

@Injectable({ providedIn: 'root' })
export class D20Api {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'http://localhost:8080/api';

  getCharacters() { return this.http.get<Character[]>(`${this.baseUrl}/characters`); }
  createCharacter(character: CharacterInput) { return this.http.post<Character>(`${this.baseUrl}/characters`, character); }
  getEquipment(name: string) {
    const params = name.trim() ? new HttpParams().set('name', name.trim()) : undefined;
    return this.http.get<CatalogEntry[]>(`${this.baseUrl}/dnd/equipment`, { params });
  }
}
