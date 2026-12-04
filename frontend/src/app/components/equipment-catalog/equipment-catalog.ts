import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectorRef, Component, DestroyRef, EventEmitter, Input, OnInit, Output, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { forkJoin, map, Observable, Subscription } from 'rxjs';
import { CatalogEntry } from '../../models/catalog-entry';
import { EquipmentDetail } from '../../models/equipment';
import { D20Api } from '../../services/d20-api.service';

type CatalogGroup = 'all' | 'weapon' | 'armor' | 'shield' | 'other';

@Component({
  selector: 'app-equipment-catalog',
  templateUrl: './equipment-catalog.html',
})
export class EquipmentCatalogComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private catalogRequest?: Subscription;
  private detailRequest?: Subscription;
  readonly groups: { value: CatalogGroup; label: string }[] = [
    { value: 'all', label: 'Todos' },
    { value: 'weapon', label: 'Armas' },
    { value: 'armor', label: 'Armaduras' },
    { value: 'shield', label: 'Escudos' },
    { value: 'other', label: 'Outros' },
  ];
  selectedGroup: CatalogGroup = 'all';
  readonly damageLabels: Record<string, string> = {
    Bludgeoning: 'contundente', Piercing: 'perfurante', Slashing: 'cortante',
  };
  private readonly api = inject(D20Api);
  private readonly changeDetector = inject(ChangeDetectorRef);
  equipment: CatalogEntry[] = [];
  loading = false;
  error = '';
  searchName = '';
  @Input({ required: true }) characterId!: number;
  @Output() added = new EventEmitter<void>();
  selectedEquipment: EquipmentDetail | null = null;
  selectedIndex: string | null = null;
  loadingDetail = false;
  detailError = '';
  adding = false;
  addError = '';
  addMessage = '';

  ngOnInit(): void {
    this.loadEquipment();
  }

  selectGroup(group: CatalogGroup): void {
    this.selectedGroup = group;
    this.loadEquipment();
  }

  loadEquipment(): void {
    this.catalogRequest?.unsubscribe();
    this.detailRequest?.unsubscribe();
    this.equipment = [];
    this.loading = true;
    this.error = '';
    this.selectedEquipment = null;
    this.selectedIndex = null;
    this.detailError = '';
    this.addMessage = '';
    this.catalogRequest = this.findEquipment().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: equipment => { this.equipment = equipment; this.loading = false; this.changeDetector.markForCheck(); },
      error: () => { this.error = 'Não foi possível consultar os equipamentos.'; this.loading = false; this.changeDetector.markForCheck(); },
    });
  }

  private findEquipment(): Observable<CatalogEntry[]> {
    switch (this.selectedGroup) {
      case 'weapon':
        return this.api.getEquipment(this.searchName, 'weapon');
      case 'armor':
      case 'shield': {
        const showShields = this.selectedGroup === 'shield';
        return this.api.getEquipment(this.searchName, 'armor').pipe(
          map(items => items.filter(item => (item.index === 'shield') === showShields)),
        );
      }
      case 'other':
        return forkJoin({
          all: this.api.getEquipment(this.searchName),
          weapons: this.api.getEquipment('', 'weapon'),
          armor: this.api.getEquipment('', 'armor'),
        }).pipe(map(({ all, weapons, armor }) => {
          const excluded = new Set([...weapons, ...armor].map(item => item.index));
          return all.filter(item => !excluded.has(item.index));
        }));
      default:
        return this.api.getEquipment(this.searchName);
    }
  }

  selectEquipment(entry: CatalogEntry): void {
    this.detailRequest?.unsubscribe();
    if (this.selectedIndex === entry.index) {
      this.selectedIndex = null;
      this.selectedEquipment = null;
      return;
    }
    this.selectedIndex = entry.index;
    this.loadingDetail = true;
    this.selectedEquipment = null;
    this.detailError = '';
    this.addError = '';
    this.addMessage = '';
    this.detailRequest = this.api.getEquipmentDetail(entry.index).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: detail => { this.selectedEquipment = detail; this.loadingDetail = false; this.changeDetector.markForCheck(); },
      error: () => { this.detailError = 'Não foi possível carregar os detalhes do equipamento.'; this.loadingDetail = false; this.changeDetector.markForCheck(); },
    });
  }

  addToInventory(): void {
    if (!this.selectedEquipment) {
      return;
    }
    this.adding = true;
    this.addError = '';
    this.addMessage = '';
    this.api.addInventoryItem(this.characterId, this.selectedEquipment.index).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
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
