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
  @Output() retry = new EventEmitter<void>();
  @Output() selected = new EventEmitter<number>();
}
