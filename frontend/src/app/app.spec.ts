import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { of } from 'rxjs';
import { App } from './app';
import { D20Api } from './services/d20-api.service';
import { Character } from './models/character';
import { CharacterFormComponent } from './components/character-form/character-form';
import { EquipmentCatalogComponent } from './components/equipment-catalog/equipment-catalog';

describe('App', () => {
  const character: Character = {
    id: 1, name: 'Aric', race: 'human', characterClass: 'fighter', level: 1,
    strength: 16, dexterity: 12, constitution: 14, intelligence: 10, wisdom: 11,
    charisma: 10, createdAt: '2026-12-01T00:00:00Z',
  };
  const api = {
    getCharacters: vi.fn(() => of([] as Character[])),
    createCharacter: vi.fn(() => of(character)),
    getEquipment: vi.fn(() => of([{ index: 'longsword', name: 'Longsword' }])),
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    await TestBed.configureTestingModule({ imports: [App], providers: [{ provide: D20Api, useValue: api }] }).compileComponents();
  });

  it('validates the form and adds a created character to the list', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const form = fixture.debugElement.query(By.directive(CharacterFormComponent)).componentInstance as CharacterFormComponent;
    form.createCharacter();
    expect(api.createCharacter).not.toHaveBeenCalled();
    form.form.patchValue({ name: 'Aric', race: 'human', characterClass: 'fighter', level: 1 });
    form.createCharacter();
    fixture.detectChanges();
    await fixture.whenStable();
    expect(api.createCharacter).toHaveBeenCalledOnce();
    expect(fixture.componentInstance.characters).toHaveLength(1);
    expect(fixture.nativeElement.textContent).toContain('Aric');
  });

  it('loads equipment through the API service', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const catalog = fixture.debugElement.query(By.directive(EquipmentCatalogComponent)).componentInstance as EquipmentCatalogComponent;
    catalog.searchName = 'sword';
    catalog.loadEquipment();
    fixture.detectChanges();
    await fixture.whenStable();
    expect(api.getEquipment).toHaveBeenCalledWith('sword');
    expect(catalog.equipment).toHaveLength(1);
    expect(fixture.nativeElement.textContent).toContain('Longsword');
  });

  it('rejects blank text, excessive length and decimal attributes before saving', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const form = fixture.debugElement.query(By.directive(CharacterFormComponent)).componentInstance as CharacterFormComponent;
    form.form.patchValue({ name: '   ', race: 'Elf', characterClass: 'Fighter', level: 1 });
    form.createCharacter();
    expect(api.createCharacter).not.toHaveBeenCalled();
    form.form.patchValue({ name: 'x'.repeat(256), level: 19.5 });
    form.createCharacter();
    expect(api.createCharacter).not.toHaveBeenCalled();
    form.fieldErrors = { name: 'Invalid name' };
    form.form.controls.name.setValue('Aric');
    expect(form.fieldErrors).toEqual({});
  });
});
