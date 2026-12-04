import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectorRef, Component, DestroyRef, EventEmitter, Input, OnInit, Output, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subscription } from 'rxjs';
import { Character } from '../../models/character';
import { EquipmentArmorClass, InventoryItem } from '../../models/equipment';
import { D20Api } from '../../services/d20-api.service';
import { EquipmentCatalogComponent } from '../equipment-catalog/equipment-catalog';

@Component({
  selector: 'app-character-detail',
  imports: [EquipmentCatalogComponent],
  templateUrl: './character-detail.html',
})
export class CharacterDetailComponent implements OnInit {
  private readonly api = inject(D20Api);
  private readonly changeDetector = inject(ChangeDetectorRef);
  private readonly destroyRef = inject(DestroyRef);
  private armorClassRequest?: Subscription;
  armorClass: EquipmentArmorClass | null = null;
  loadingArmorClass = false;
  armorClassError = '';
  @Input({ required: true }) characterId!: number;
  @Output() back = new EventEmitter<void>();
  character: Character | null = null;
  inventory: InventoryItem[] = [];
  inventoryGroups: { label: string; items: InventoryItem[] }[] = [];
  loadingCharacter = true;
  loadingInventory = true;
  characterError = '';
  inventoryError = '';
  actionError = '';
  actionItemId: number | null = null;
  exporting = false;
  exportError = '';

  ngOnInit(): void {
    this.api.getCharacter(this.characterId).subscribe({
      next: character => { this.character = character; this.loadingCharacter = false; this.changeDetector.markForCheck(); },
      error: () => { this.characterError = 'Não foi possível carregar o personagem.'; this.loadingCharacter = false; this.changeDetector.markForCheck(); },
    });
    this.loadInventory();
  }

  loadInventory(): void {
    this.loadingInventory = true;
    this.inventoryError = '';
    this.loadArmorClass();
    this.api.getInventory(this.characterId).subscribe({
      next: items => {
        this.inventory = items;
        this.inventoryGroups = groupByCategory(items);
        this.loadingInventory = false;
        this.actionItemId = null;
        this.changeDetector.markForCheck();
      },
      error: () => {
        this.inventoryError = 'Não foi possível carregar o inventário.';
        this.loadingInventory = false;
        this.actionItemId = null;
        this.changeDetector.markForCheck();
      },
    });
  }

  loadArmorClass(): void {
    this.armorClassRequest?.unsubscribe();
    this.armorClass = null;
    this.loadingArmorClass = true;
    this.armorClassError = '';
    this.armorClassRequest = this.api.getEquipmentArmorClass(this.characterId)
      .pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
        next: result => {
          this.armorClass = result;
          this.loadingArmorClass = false;
          this.changeDetector.markForCheck();
        },
        error: () => {
          this.armorClassError = 'Não foi possível calcular a CA com o equipamento atual.';
          this.loadingArmorClass = false;
          this.changeDetector.markForCheck();
        },
      });
  }

  toggleEquipped(item: InventoryItem): void {
    this.actionItemId = item.id;
    this.actionError = '';
    this.api.updateEquipped(this.characterId, item.id, !item.equipped).subscribe({
      next: () => this.loadInventory(),
      error: error => this.showActionError(error),
    });
  }

  private showActionError(error: HttpErrorResponse): void {
    this.actionError = error.error?.message ?? 'Não foi possível atualizar o inventário.';
    this.actionItemId = null;
    this.changeDetector.markForCheck();
  }

  downloadExport(): void {
    this.exporting = true;
    this.exportError = '';
    this.api.exportCharacter(this.characterId).subscribe({
      next: response => {
        const file = response.body;
        if (!file) {
          this.exportError = 'A ficha exportada veio vazia.';
        } else {
          const url = URL.createObjectURL(file);
          const link = document.createElement('a');
          link.href = url;
          link.download = `character-${this.characterId}.json`;
          link.click();
          URL.revokeObjectURL(url);
        }
        this.exporting = false;
        this.changeDetector.markForCheck();
      },
      error: () => { this.exportError = 'Não foi possível exportar a ficha.'; this.exporting = false; this.changeDetector.markForCheck(); },
    });
  }
}

function groupByCategory(items: InventoryItem[]): { label: string; items: InventoryItem[] }[] {
  const isMain = (item: InventoryItem) => item.equipment.category === 'Weapon' || item.equipment.category === 'Armor';
  items = [...items].sort((first, second) => first.equipment.name.localeCompare(second.equipment.name));
  return [
    { label: 'Armas', items: items.filter(item => item.equipment.category === 'Weapon') },
    { label: 'Armaduras e escudos', items: items.filter(item => item.equipment.category === 'Armor') },
    { label: 'Outros itens', items: items.filter(item => !isMain(item)) },
  ].filter(group => group.items.length > 0);
}
