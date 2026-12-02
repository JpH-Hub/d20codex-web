import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectorRef, Component, EventEmitter, Input, OnInit, Output, inject } from '@angular/core';
import { Character } from '../../models/character';
import { InventoryItem } from '../../models/equipment';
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
  @Input({ required: true }) characterId!: number;
  @Output() back = new EventEmitter<void>();
  character: Character | null = null;
  inventory: InventoryItem[] = [];
  quantities: Record<number, number> = {};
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
    this.api.getInventory(this.characterId).subscribe({
      next: items => {
        this.inventory = items;
        this.quantities = Object.fromEntries(items.map(item => [item.id, item.quantity]));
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

  updateQuantity(item: InventoryItem): void {
    const quantity = this.quantities[item.id];
    if (!Number.isInteger(quantity) || quantity < 1) {
      this.actionError = 'Informe uma quantidade inteira maior que zero.';
      return;
    }
    this.actionItemId = item.id;
    this.actionError = '';
    this.api.updateInventoryQuantity(this.characterId, item.id, quantity).subscribe({
      next: () => this.loadInventory(),
      error: error => this.showActionError(error),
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
