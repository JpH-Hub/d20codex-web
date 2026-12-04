export interface CatalogEntry { index: string; name: string; }

export class CatalogOption implements CatalogEntry {
  constructor(readonly index: string, readonly name: string) {}

  compareByName(other: CatalogOption): number {
    return this.name.localeCompare(other.name, 'pt-BR', { sensitivity: 'base' });
  }
}
