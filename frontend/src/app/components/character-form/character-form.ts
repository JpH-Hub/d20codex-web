import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectorRef, Component, EventEmitter, Output, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Character } from '../../models/character';
import { D20Api } from '../../services/d20-api.service';

@Component({
  selector: 'app-character-form',
  imports: [ReactiveFormsModule],
  templateUrl: './character-form.html',
})
export class CharacterFormComponent {
  private readonly api = inject(D20Api);
  private readonly changeDetector = inject(ChangeDetectorRef);
  @Output() created = new EventEmitter<Character>();
  saving = false;
  saveError = '';
  fieldErrors: Record<string, string> = {};

  form = new FormGroup({
    name: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    race: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    characterClass: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    level: this.numberControl(),
    strength: this.numberControl(),
    dexterity: this.numberControl(),
    constitution: this.numberControl(),
    intelligence: this.numberControl(),
    wisdom: this.numberControl(),
    charisma: this.numberControl(),
  });

  private numberControl(): FormControl<number> {
    return new FormControl(10, { nonNullable: true, validators: [Validators.required, Validators.min(1), Validators.max(20)] });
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
    return control.hasError('required') ? 'Obrigatório' : 'Use um valor de 1 a 20';
  }
}
