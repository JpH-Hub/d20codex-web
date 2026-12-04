import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Character, CharacterInput } from '../models/character';
import { CatalogEntry, CatalogOption } from '../models/catalog-entry';
import { EquipmentArmorClass, EquipmentDetail, InventoryItem } from '../models/equipment';

@Injectable({ providedIn: 'root' })
export class D20Api {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'http://localhost:8080/api';

  getCharacters() { return this.http.get<Character[]>(`${this.baseUrl}/characters`); }
  getCharacter(characterId: number) { return this.http.get<Character>(`${this.baseUrl}/characters/${characterId}`); }
  createCharacter(character: CharacterInput) { return this.http.post<Character>(`${this.baseUrl}/characters`, character); }

  async getCharacterOptions(resource: 'races' | 'classes', signal: AbortSignal): Promise<CatalogOption[]> {
    const response = await fetch(`${this.baseUrl}/dnd/${resource}`, { signal });
    if (!response.ok) {
      throw new Error(`Catalog request failed with HTTP ${response.status}`);
    }
    const entries: CatalogEntry[] = await response.json();
    return entries
      .map(entry => new CatalogOption(entry.index, entry.name))
      .sort((first, second) => first.compareByName(second));
  }

  getEquipment(name: string, category?: string) {
    let params = new HttpParams();
    if (name.trim()) params = params.set('name', name.trim());
    if (category) params = params.set('category', category);
    return this.http.get<CatalogEntry[]>(`${this.baseUrl}/dnd/equipment`, { params });
  }
  getEquipmentDetail(index: string) { return this.http.get<EquipmentDetail>(`${this.baseUrl}/dnd/equipment/${index}`); }
  getInventory(characterId: number) { return this.http.get<InventoryItem[]>(`${this.baseUrl}/characters/${characterId}/inventory-items`); }
  getEquipmentArmorClass(characterId: number) {
    return this.http.get<EquipmentArmorClass>(`${this.baseUrl}/characters/${characterId}/inventory-items/armor-class`);
  }
  addInventoryItem(characterId: number, externalId: string) {
    return this.http.post<InventoryItem>(`${this.baseUrl}/characters/${characterId}/inventory-items`, { externalId });
  }
  updateEquipped(characterId: number, itemId: number, equipped: boolean) {
    return this.http.put<InventoryItem>(`${this.baseUrl}/characters/${characterId}/inventory-items/${itemId}/equipped`, { equipped });
  }
  exportCharacter(characterId: number) {
    return this.http.get(`${this.baseUrl}/characters/${characterId}/export`, { observe: 'response', responseType: 'blob' });
  }
}
