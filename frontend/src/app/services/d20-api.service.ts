import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Character, CharacterInput } from '../models/character';
import { CatalogEntry } from '../models/catalog-entry';
import { EquipmentDetail, InventoryItem } from '../models/equipment';

@Injectable({ providedIn: 'root' })
export class D20Api {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'http://localhost:8080/api';

  getCharacters() { return this.http.get<Character[]>(`${this.baseUrl}/characters`); }
  getCharacter(characterId: number) { return this.http.get<Character>(`${this.baseUrl}/characters/${characterId}`); }
  createCharacter(character: CharacterInput) { return this.http.post<Character>(`${this.baseUrl}/characters`, character); }
  getEquipment(name: string) {
    const params = name.trim() ? new HttpParams().set('name', name.trim()) : undefined;
    return this.http.get<CatalogEntry[]>(`${this.baseUrl}/dnd/equipment`, { params });
  }
  getEquipmentDetail(index: string) { return this.http.get<EquipmentDetail>(`${this.baseUrl}/dnd/equipment/${index}`); }
  getInventory(characterId: number) { return this.http.get<InventoryItem[]>(`${this.baseUrl}/characters/${characterId}/inventory-items`); }
  addInventoryItem(characterId: number, externalId: string, quantity: number) {
    return this.http.post<InventoryItem>(`${this.baseUrl}/characters/${characterId}/inventory-items`, { externalId, quantity });
  }
  updateInventoryQuantity(characterId: number, itemId: number, quantity: number) {
    return this.http.put<InventoryItem>(`${this.baseUrl}/characters/${characterId}/inventory-items/${itemId}/quantity`, { quantity });
  }
  updateEquipped(characterId: number, itemId: number, equipped: boolean) {
    return this.http.put<InventoryItem>(`${this.baseUrl}/characters/${characterId}/inventory-items/${itemId}/equipped`, { equipped });
  }
  exportCharacter(characterId: number) {
    return this.http.get(`${this.baseUrl}/characters/${characterId}/export`, { observe: 'response', responseType: 'blob' });
  }
}
