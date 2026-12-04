import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { of } from 'rxjs';
import { App } from './app';
import { D20Api } from './services/d20-api.service';
import { Character } from './models/character';
import { CatalogOption } from './models/catalog-entry';
import { CharacterFormComponent } from './components/character-form/character-form';
import { EquipmentCatalogComponent } from './components/equipment-catalog/equipment-catalog';
import { CharacterDetailComponent } from './components/character-detail/character-detail';
import { EquipmentArmorClass, InventoryItem } from './models/equipment';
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
    getEquipmentArmorClass: vi.fn(() => of<EquipmentArmorClass>({
      total: 11, base: 10, armorName: null, dexterityModifier: 1, shieldBonus: 0, shieldName: null,
    })),
    getInventory: vi.fn(() => of([] as InventoryItem[])),
    createCharacter: vi.fn(() => of(character)),
    getCharacterOptions: vi.fn(async (resource: 'races' | 'classes') => resource === 'races'
      ? [new CatalogOption('elf', 'Elf'), new CatalogOption('human', 'Human')]
      : [new CatalogOption('fighter', 'Fighter'), new CatalogOption('wizard', 'Wizard')]),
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
    fixture.nativeElement.querySelector('.open-sheet').click();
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

  it('retries a failed catalog and saves the selected race and class', async () => {
    api.getCharacterOptions
      .mockResolvedValueOnce([new CatalogOption('elf', 'Elf'), new CatalogOption('human', 'Human')])
      .mockRejectedValueOnce(new Error('Catalog unavailable'));
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Falha ao carregar as opções de classe');
    fixture.nativeElement.querySelector('[aria-label="Tentar novamente: Classe"]').click();
    await fixture.whenStable();
    fixture.detectChanges();

    const race: HTMLSelectElement = fixture.nativeElement.querySelector('#race');
    const characterClass: HTMLSelectElement = fixture.nativeElement.querySelector('#characterClass');
    expect(Array.from(characterClass.options, option => option.value)).toEqual(['', 'Fighter', 'Wizard']);
    race.value = 'Elf';
    race.dispatchEvent(new Event('change'));
    characterClass.value = 'Fighter';
    characterClass.dispatchEvent(new Event('change'));
    const name: HTMLInputElement = fixture.nativeElement.querySelector('[formControlName="name"]');
    name.value = 'Aric';
    name.dispatchEvent(new Event('input'));
    fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit', { cancelable: true }));
    expect(api.createCharacter).toHaveBeenCalledWith(expect.objectContaining({ race: 'Elf', characterClass: 'Fighter' }));
    expect(api.getCharacterOptions.mock.calls.map(([resource]) => resource)).toEqual(['races', 'classes', 'classes']);
  });

  it('opens the catalog automatically and separates shields from armor without a name search', () => {
    api.getCharacters.mockReturnValueOnce(of([character]));
    const equipment = [{ index: 'chain-mail', name: 'Chain Mail' }, { index: 'shield', name: 'Shield' }];
    api.getEquipment.mockReturnValueOnce(of(equipment)).mockReturnValueOnce(of(equipment));
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    fixture.nativeElement.querySelector('.open-sheet').click();
    fixture.detectChanges();
    expect(api.getEquipment).toHaveBeenCalledWith('');
    expect(fixture.nativeElement.querySelectorAll('.catalog-item')).toHaveLength(2);
    const buttons: HTMLButtonElement[] = [...fixture.nativeElement.querySelectorAll('.catalog-filters button')];
    buttons.find(button => button.textContent.trim() === 'Escudos')!.click();
    fixture.detectChanges();
    expect(api.getEquipment).toHaveBeenLastCalledWith('', 'armor');
    const results = fixture.nativeElement.querySelectorAll('.catalog-item');
    expect(results).toHaveLength(1);
    expect(results[0].textContent).toContain('Shield');
  });

  it('opens a character sheet with attributes and inventory', async () => {
    api.getCharacters.mockReturnValueOnce(of([character]));
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    fixture.nativeElement.querySelector('.open-sheet').click();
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
    fixture.nativeElement.querySelector('.open-sheet').click();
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
    fixture.nativeElement.querySelector('.open-sheet').click();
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

  it('shows an explicit accessible action to open each character sheet', () => {
    api.getCharacters.mockReturnValueOnce(of([character]));
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const open: HTMLButtonElement = fixture.nativeElement.querySelector('.open-sheet');
    expect(open.textContent).toContain('Aric');
    expect(open.getAttribute('aria-label')).toBe('Abrir ficha de Aric');
  });

  it('orders sheets by name and finds a character without typing accents', () => {
    api.getCharacters.mockReturnValueOnce(of([
      { ...character, id: 4, name: 'Zora' },
      { ...character, id: 3, name: 'Ária' },
      { ...character, id: 2, name: 'Aria' },
    ]));
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const sheetNames = () => Array.from(
      fixture.nativeElement.querySelectorAll('.open-sheet .row-title'),
      (element: Element) => element.textContent,
    );
    expect(sheetNames()).toEqual(['Aria', 'Ária', 'Zora']);

    const search: HTMLInputElement = fixture.nativeElement.querySelector('#character-search');
    search.value = 'ARIA';
    search.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(sheetNames()).toEqual(['Aria', 'Ária']);
  });

  it('groups the inventory into weapons, armor and other items', () => {
    api.getCharacters.mockReturnValueOnce(of([character]));
    api.getInventory.mockReturnValueOnce(of([
      { id: 1, equipment: { id: 1, externalId: 'rope', name: 'Rope', category: 'Adventuring Gear' }, equipped: false },
      { id: 2, equipment: { id: 2, externalId: 'chain-mail', name: 'Chain Mail', category: 'Armor' }, equipped: true },
      { id: 3, equipment: { id: 3, externalId: 'longsword', name: 'Longsword', category: 'Weapon' }, equipped: false },
      { id: 4, equipment: { id: 4, externalId: 'mystery', name: 'Mystery', category: null }, equipped: false },
    ] as InventoryItem[]));
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    fixture.nativeElement.querySelector('.open-sheet').click();
    fixture.detectChanges();
    const headings = [...fixture.nativeElement.querySelectorAll('h3')].map((heading: HTMLElement) => heading.textContent?.trim());
    expect(headings).toEqual(['Defesa', 'Atributos', 'Armas (1)', 'Armaduras e escudos (1)', 'Outros itens (2)']);
    expect(fixture.nativeElement.textContent).toContain('Sem categoria');
    const otherItems = [...fixture.nativeElement.querySelectorAll('.inventory-row strong')].map((name: HTMLElement) => name.textContent);
    expect(otherItems.slice(2)).toEqual(['Mystery', 'Rope']);
  });

  it('shows equipment details and the add action right below the chosen item', async () => {
    api.getCharacters.mockReturnValueOnce(of([character]));
    api.getEquipment.mockReturnValueOnce(of([{ index: 'club', name: 'Club' }, { index: 'longsword', name: 'Longsword' }, { index: 'mace', name: 'Mace' }]));
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    fixture.nativeElement.querySelector('.open-sheet').click();
    fixture.detectChanges();
    const catalog = fixture.debugElement.query(By.directive(EquipmentCatalogComponent)).componentInstance as EquipmentCatalogComponent;
    fixture.detectChanges();
    const items: HTMLButtonElement[] = [...fixture.nativeElement.querySelectorAll('.catalog-item')];
    items[1].click();
    fixture.detectChanges();
    const row = items[1].closest('li') as HTMLElement;
    expect(items[1].getAttribute('aria-expanded')).toBe('true');
    expect(row.querySelector('.detail-panel')?.textContent).toContain('Adicionar ao inventário');
    expect(fixture.nativeElement.querySelectorAll('.detail-panel')).toHaveLength(1);
    items[1].click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('.detail-panel')).toHaveLength(0);
  });

  it('refreshes every inventory item after equipping', () => {
    api.getCharacters.mockReturnValueOnce(of([character]));
    api.getEquipmentArmorClass.mockReturnValueOnce(of({
      total: 18, base: 16, armorName: 'Chain Mail', dexterityModifier: 0, shieldBonus: 2, shieldName: 'Shield',
    })).mockReturnValueOnce(of({
      total: 16, base: 16, armorName: 'Chain Mail', dexterityModifier: 0, shieldBonus: 0, shieldName: null,
    }));
    const sword: InventoryItem = { id: 7, equipment: { id: 2, externalId: 'longsword', name: 'Longsword', category: 'Weapon' }, equipped: false };
    const shield: InventoryItem = { id: 8, equipment: { id: 3, externalId: 'shield', name: 'Shield', category: 'Armor' }, equipped: true };
    api.getInventory.mockReturnValueOnce(of([sword, shield])).mockReturnValueOnce(of([{ ...sword, equipped: true }, { ...shield, equipped: false }]));
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    fixture.nativeElement.querySelector('.open-sheet').click();
    fixture.detectChanges();
    const detail = fixture.debugElement.query(By.directive(CharacterDetailComponent)).componentInstance as CharacterDetailComponent;
    detail.toggleEquipped(sword);
    fixture.detectChanges();
    expect(api.updateEquipped).toHaveBeenCalledWith(1, 7, true);
    expect(detail.inventory[1].equipped).toBe(false);
    expect(api.getEquipmentArmorClass).toHaveBeenCalledTimes(2);
    expect(fixture.nativeElement.textContent).toContain('CA por equipamento: 16');
  });

  it('shows a business rule conflict without changing the inventory', () => {
    api.getCharacters.mockReturnValueOnce(of([character]));
    const shield: InventoryItem = { id: 8, equipment: { id: 3, externalId: 'shield', name: 'Shield', category: 'Armor' }, equipped: false };
    api.getInventory.mockReturnValueOnce(of([shield]));
    api.updateEquipped.mockReturnValueOnce(throwError(() => new HttpErrorResponse({ status: 409, error: { message: 'Hands are occupied' } })));
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    fixture.nativeElement.querySelector('.open-sheet').click();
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
