import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { Character } from './models/character';
import { D20Api } from './services/d20-api.service';
import { CharacterListComponent } from './components/character-list/character-list';
import { CharacterFormComponent } from './components/character-form/character-form';
import { CharacterDetailComponent } from './components/character-detail/character-detail';

@Component({
  selector: 'app-root',
  imports: [CharacterListComponent, CharacterFormComponent, CharacterDetailComponent],
  templateUrl: './app.html',
})
export class App implements OnInit {
  private readonly api = inject(D20Api);
  private readonly changeDetector = inject(ChangeDetectorRef);
  characters: Character[] = [];
  loadingCharacters = false;
  characterError = '';
  selectedCharacterId: number | null = null;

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
