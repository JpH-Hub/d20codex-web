import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectorRef, Component, DestroyRef, EventEmitter, OnInit, Output, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Character } from '../../models/character';
import { CatalogOption } from '../../models/catalog-entry';
import { D20Api } from '../../services/d20-api.service';

interface CatalogField {
  resource: 'races' | 'classes';
  controlName: 'race' | 'characterClass';
  label: string;
  options: CatalogOption[];
  status: 'loading' | 'loaded' | 'error';
}

@Component({
  selector: 'app-character-form',
  imports: [ReactiveFormsModule],
  templateUrl: './character-form.html',
})
export class CharacterFormComponent implements OnInit {
  private readonly api = inject(D20Api);
  private readonly changeDetector = inject(ChangeDetectorRef);
  private readonly catalogRequests = new AbortController();
  @Output() created = new EventEmitter<Character>();
  saving = false;
  saveError = '';
  fieldErrors: Record<string, string> = {};
  readonly catalogFields: CatalogField[] = [
    { resource: 'races', controlName: 'race', label: 'Raça', options: [], status: 'loading' },
    { resource: 'classes', controlName: 'characterClass', label: 'Classe', options: [], status: 'loading' },
  ];

  form = new FormGroup({
    name: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.pattern(/\S/), Validators.maxLength(255)] }),
    race: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.pattern(/\S/), Validators.maxLength(255)] }),
    characterClass: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.pattern(/\S/), Validators.maxLength(255)] }),
    level: this.numberControl(),
    strength: this.numberControl(),
    dexterity: this.numberControl(),
    constitution: this.numberControl(),
    intelligence: this.numberControl(),
    wisdom: this.numberControl(),
    charisma: this.numberControl(),
  });

  constructor() {
    inject(DestroyRef).onDestroy(() => this.catalogRequests.abort());
    this.form.valueChanges.subscribe(() => {
      this.fieldErrors = {};
      this.saveError = '';
      this.changeDetector.markForCheck();
    });
  }

  ngOnInit(): void {
    for (const field of this.catalogFields) void this.loadCatalog(field);
  }

  async loadCatalog(field: CatalogField): Promise<void> {
    field.status = 'loading';
    try {
      field.options = await this.api.getCharacterOptions(field.resource, this.catalogRequests.signal);
      field.status = 'loaded';
    } catch {
      field.status = 'error';
    } finally {
      if (!this.catalogRequests.signal.aborted) this.changeDetector.markForCheck();
    }
  }

  private numberControl(): FormControl<number> {
    return new FormControl(10, { nonNullable: true, validators: [Validators.required, Validators.min(1), Validators.max(20), Validators.pattern(/^\d+$/)] });
  }

  createCharacter(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving = true;
    this.saveError = '';
    this.fieldErrors = {};
    this.api.createCharacter(this.form.getRawValue()).subscribe({
      next: character => {
        this.created.emit(character);
        this.form.reset();
        this.saving = false;
        this.changeDetector.markForCheck();
      },
      error: (error: HttpErrorResponse) => {
        this.fieldErrors = error.error?.fieldErrors ?? {};
        this.saveError = error.error?.message ?? 'Não foi possível criar o personagem.';
        this.saving = false;
        this.changeDetector.markForCheck();
      },
    });
  }

  fieldError(name: string): string {
    const control = this.form.get(name);
    if (this.fieldErrors[name]) return this.fieldErrors[name];
    if (!control?.touched || !control.invalid) return '';
    if (control.hasError('required')) return 'Obrigatório';
    if (control.hasError('maxlength')) return 'Use no máximo 255 caracteres';
    if (typeof control.value === 'string') return 'Digite um texto válido';
    return 'Use um número inteiro de 1 a 20';
  }
}
