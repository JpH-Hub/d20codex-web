import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectorRef, Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { CatalogEntry } from '../../models/catalog-entry';
import { EquipmentDetail } from '../../models/equipment';
import { D20Api } from '../../services/d20-api.service';

@Component({
  selector: 'app-equipment-catalog',
  templateUrl: './equipment-catalog.html',
})
export class EquipmentCatalogComponent {
  private readonly api = inject(D20Api);
  private readonly changeDetector = inject(ChangeDetectorRef);
  equipment: CatalogEntry[] = [];
  loading = false;
  error = '';
  searchName = '';
  @Input({ required: true }) characterId!: number;
  @Output() added = new EventEmitter<void>();
  selectedEquipment: EquipmentDetail | null = null;
  loadingDetail = false;
  detailError = '';
  addQuantity = 1;
  adding = false;
  addError = '';
  addMessage = '';

  get validAddQuantity(): boolean { return Number.isInteger(this.addQuantity) && this.addQuantity > 0; }

  loadEquipment(): void {
    this.loading = true;
    this.error = '';
    this.selectedEquipment = null;
    this.detailError = '';
    this.addMessage = '';
    this.api.getEquipment(this.searchName).subscribe({
      next: equipment => { this.equipment = equipment; this.loading = false; this.changeDetector.markForCheck(); },
      error: () => { this.error = 'Não foi possível consultar os equipamentos.'; this.loading = false; this.changeDetector.markForCheck(); },
    });
  }

  selectEquipment(entry: CatalogEntry): void {
    this.loadingDetail = true;
    this.selectedEquipment = null;
    this.detailError = '';
    this.addError = '';
    this.addMessage = '';
    this.api.getEquipmentDetail(entry.index).subscribe({
      next: detail => { this.selectedEquipment = detail; this.loadingDetail = false; this.changeDetector.markForCheck(); },
      error: () => { this.detailError = 'Não foi possível carregar os detalhes do equipamento.'; this.loadingDetail = false; this.changeDetector.markForCheck(); },
    });
  }

  addToInventory(): void {
    if (!this.selectedEquipment || !this.validAddQuantity) {
      this.addError = 'Informe uma quantidade inteira maior que zero.';
      return;
    }
    this.adding = true;
    this.addError = '';
    this.addMessage = '';
    this.api.addInventoryItem(this.characterId, this.selectedEquipment.index, this.addQuantity).subscribe({
      next: () => {
        this.adding = false;
        this.addMessage = 'Equipamento adicionado ao inventário.';
        this.added.emit();
        this.changeDetector.markForCheck();
      },
      error: (error: HttpErrorResponse) => {
        this.adding = false;
        this.addError = error.error?.message ?? 'Não foi possível adicionar o equipamento.';
        this.changeDetector.markForCheck();
      },
    });
  }
}
