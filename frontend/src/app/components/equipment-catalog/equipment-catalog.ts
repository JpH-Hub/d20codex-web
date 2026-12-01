import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { CatalogEntry } from '../../models/catalog-entry';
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

  loadEquipment(): void {
    this.loading = true;
    this.error = '';
    this.api.getEquipment(this.searchName).subscribe({
      next: equipment => { this.equipment = equipment; this.loading = false; this.changeDetector.markForCheck(); },
      error: () => { this.error = 'Não foi possível consultar os equipamentos.'; this.loading = false; this.changeDetector.markForCheck(); },
    });
  }
}
