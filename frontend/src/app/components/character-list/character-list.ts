import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Character } from '../../models/character';

@Component({
  selector: 'app-character-list',
  templateUrl: './character-list.html',
})
export class CharacterListComponent {
  @Input() characters: Character[] = [];
  @Input() loading = false;
  @Input() error = '';
  @Input() activeCharacterId: number | null = null;
  @Output() retry = new EventEmitter<void>();
  @Output() selected = new EventEmitter<number>();

  searchName = '';

  get visibleCharacters(): Character[] {
    const search = normalizeName(this.searchName.trim());
    return search ? this.characters.filter(character => normalizeName(character.name).includes(search)) : this.characters;
  }
}

function normalizeName(name: string): string {
  return name.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('pt-BR');
}
