import { ChangeDetectorRef, Component, ElementRef, Injector, OnInit, afterNextRender, inject, viewChild } from '@angular/core';
import { Character } from './models/character';
import { D20Api } from './services/d20-api.service';
import { CharacterListComponent } from './components/character-list/character-list';
import { CharacterFormComponent } from './components/character-form/character-form';
import { CharacterDetailComponent } from './components/character-detail/character-detail';

const characterNameOrder = new Intl.Collator('pt-BR', { sensitivity: 'base', numeric: true });

function orderCharacters(characters: Character[]): Character[] {
  return [...characters].sort((first, second) =>
    characterNameOrder.compare(first.name, second.name) || first.id - second.id,
  );
}

@Component({
  selector: 'app-root',
  imports: [CharacterListComponent, CharacterFormComponent, CharacterDetailComponent],
  templateUrl: './app.html',
})
export class App implements OnInit {
  private readonly api = inject(D20Api);
  private readonly changeDetector = inject(ChangeDetectorRef);
  private readonly injector = inject(Injector);
  private readonly activePage = viewChild.required<ElementRef<HTMLElement>>('activePage');
  private readonly characterIndex = viewChild.required<ElementRef<HTMLElement>>('characterIndex');
  characters: Character[] = [];
  loadingCharacters = false;
  characterError = '';
  selectedCharacterId: number | null = null;

  ngOnInit(): void { this.loadCharacters(); }

  selectCharacter(characterId: number | null, focusForm = false): void {
    if (this.selectedCharacterId === characterId) return;
    this.selectedCharacterId = characterId;
    afterNextRender(() => {
      const target = characterId === null && !focusForm ? this.characterIndex() : this.activePage();
      target.nativeElement.focus();
    }, { injector: this.injector });
  }

  loadCharacters(): void {
    this.loadingCharacters = true;
    this.characterError = '';
    this.api.getCharacters().subscribe({
      next: characters => { this.characters = orderCharacters(characters); this.loadingCharacters = false; this.changeDetector.markForCheck(); },
      error: () => { this.characterError = 'Não foi possível carregar os personagens.'; this.loadingCharacters = false; this.changeDetector.markForCheck(); },
    });
  }

  onCharacterCreated(character: Character): void {
    this.characters = orderCharacters([...this.characters, character]);
    this.changeDetector.markForCheck();
  }
}
