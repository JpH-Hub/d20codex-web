import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { Character } from './models/character';
import { D20Api } from './services/d20-api.service';
import { CharacterListComponent } from './components/character-list/character-list';
import { CharacterFormComponent } from './components/character-form/character-form';
import { EquipmentCatalogComponent } from './components/equipment-catalog/equipment-catalog';

@Component({
  selector: 'app-root',
  imports: [CharacterListComponent, CharacterFormComponent, EquipmentCatalogComponent],
  templateUrl: './app.html',
})
export class App implements OnInit {
  private readonly api = inject(D20Api);
  private readonly changeDetector = inject(ChangeDetectorRef);
  characters: Character[] = [];
  loadingCharacters = false;
  characterError = '';

  ngOnInit(): void { this.loadCharacters(); }

  loadCharacters(): void {
    this.loadingCharacters = true;
    this.characterError = '';
    this.api.getCharacters().subscribe({
      next: characters => { this.characters = characters; this.loadingCharacters = false; this.changeDetector.markForCheck(); },
      error: () => { this.characterError = 'Não foi possível carregar os personagens.'; this.loadingCharacters = false; this.changeDetector.markForCheck(); },
    });
  }

  onCharacterCreated(character: Character): void {
    this.characters = [...this.characters, character];
    this.changeDetector.markForCheck();
  }
}
