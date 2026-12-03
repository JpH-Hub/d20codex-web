import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { of } from 'rxjs';
import { App } from './app';
import { D20Api } from './services/d20-api.service';
import { Character } from './models/character';
import { CharacterFormComponent } from './components/character-form/character-form';
import { EquipmentCatalogComponent } from './components/equipment-catalog/equipment-catalog';
import { CharacterDetailComponent } from './components/character-detail/character-detail';
import { InventoryItem } from './models/equipment';
import { HttpErrorResponse } from '@angular/common/http';
import { throwError } from 'rxjs';

describe('App', () => {
  const character: Character = {
    id: 1, name: 'Aric', race: 'human', characterClass: 'fighter', level: 1,
    strength: 16, dexterity: 12, constitution: 14, intelligence: 10, wisdom: 11,
    charisma: 10, createdAt: '2026-12-01T00:00:00Z',
  };
  const api = {
    getCharacters: vi.fn(() => of([] as Character[])),
    getCharacter: vi.fn(() => of(character)),
    getInventory: vi.fn(() => of([] as InventoryItem[])),
    createCharacter: vi.fn(() => of(character)),
    getEquipment: vi.fn(() => of([{ index: 'longsword', name: 'Longsword' }])),
    getEquipmentDetail: vi.fn(() => of({ index: 'longsword', name: 'Longsword', category: 'Weapon', armorCategory: null, twoHanded: false, weight: 3, description: ['A sword'] })),
    addInventoryItem: vi.fn(() => of({})),
    updateEquipped: vi.fn(() => of({})),
    exportCharacter: vi.fn(() => of({ body: new Blob(['{}']) })),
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
    api.getCharacters.mockReturnValueOnce(of([character]));
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    fixture.nativeElement.querySelector('.text-button').click();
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

  it('opens a character sheet with attributes and inventory', async () => {
    api.getCharacters.mockReturnValueOnce(of([character]));
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    fixture.nativeElement.querySelector('.text-button').click();
    fixture.detectChanges();
    await fixture.whenStable();
    expect(api.getCharacter).toHaveBeenCalledWith(1);
    expect(api.getInventory).toHaveBeenCalledWith(1);
    expect(fixture.nativeElement.textContent).toContain('Força');
    expect(fixture.nativeElement.textContent).toContain('16');
    expect(fixture.nativeElement.textContent).toContain('O inventário está vazio');
  });

  it('adds catalog equipment and refreshes the character inventory', async () => {
    api.getCharacters.mockReturnValueOnce(of([character]));
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    fixture.nativeElement.querySelector('.text-button').click();
    fixture.detectChanges();
    const catalog = fixture.debugElement.query(By.directive(EquipmentCatalogComponent)).componentInstance as EquipmentCatalogComponent;
    catalog.loadEquipment();
    catalog.selectEquipment({ index: 'longsword', name: 'Longsword' });
    catalog.addToInventory();
    fixture.detectChanges();
    expect(api.getEquipmentDetail).toHaveBeenCalledWith('longsword');
    expect(api.addInventoryItem).toHaveBeenCalledWith(1, 'longsword');
    expect(api.getInventory).toHaveBeenCalledTimes(2);
  });

  it('shows the conflict when the equipment is already in the inventory', () => {
    api.getCharacters.mockReturnValueOnce(of([character]));
    api.addInventoryItem.mockReturnValueOnce(throwError(() => new HttpErrorResponse({ status: 409, error: { message: 'Equipment already in inventory: longsword' } })));
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    fixture.nativeElement.querySelector('.text-button').click();
    fixture.detectChanges();
    const catalog = fixture.debugElement.query(By.directive(EquipmentCatalogComponent)).componentInstance as EquipmentCatalogComponent;
    catalog.selectEquipment({ index: 'longsword', name: 'Longsword' });
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('input[type="number"]')).toBeNull();
    catalog.addToInventory();
    fixture.detectChanges();
    expect(catalog.addError).toBe('Equipment already in inventory: longsword');
    expect(api.getInventory).toHaveBeenCalledTimes(1);
  });

  it('refreshes every inventory item after equipping', () => {
    api.getCharacters.mockReturnValueOnce(of([character]));
    const sword: InventoryItem = { id: 7, equipment: { id: 2, externalId: 'longsword', name: 'Longsword', category: 'Weapon' }, equipped: false };
    const shield: InventoryItem = { id: 8, equipment: { id: 3, externalId: 'shield', name: 'Shield', category: 'Armor' }, equipped: true };
    api.getInventory.mockReturnValueOnce(of([sword, shield])).mockReturnValueOnce(of([{ ...sword, equipped: true }, { ...shield, equipped: false }]));
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    fixture.nativeElement.querySelector('.text-button').click();
    fixture.detectChanges();
    const detail = fixture.debugElement.query(By.directive(CharacterDetailComponent)).componentInstance as CharacterDetailComponent;
    detail.toggleEquipped(sword);
    fixture.detectChanges();
    expect(api.updateEquipped).toHaveBeenCalledWith(1, 7, true);
    expect(detail.inventory[1].equipped).toBe(false);
  });

  it('shows a business rule conflict without changing the inventory', () => {
    api.getCharacters.mockReturnValueOnce(of([character]));
    const shield: InventoryItem = { id: 8, equipment: { id: 3, externalId: 'shield', name: 'Shield', category: 'Armor' }, equipped: false };
    api.getInventory.mockReturnValueOnce(of([shield]));
    api.updateEquipped.mockReturnValueOnce(throwError(() => new HttpErrorResponse({ status: 409, error: { message: 'Hands are occupied' } })));
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    fixture.nativeElement.querySelector('.text-button').click();
    fixture.detectChanges();
    const detail = fixture.debugElement.query(By.directive(CharacterDetailComponent)).componentInstance as CharacterDetailComponent;
    detail.toggleEquipped(shield);
    fixture.detectChanges();
    expect(detail.actionError).toBe('Hands are occupied');
    expect(detail.inventory[0].equipped).toBe(false);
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
