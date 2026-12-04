export interface EquipmentDetail {
  index: string;
  name: string;
  category: string | null;
  armorCategory: string | null;
  twoHanded: boolean;
  weight: number | null;
  description: string[] | null;
  armorClass?: { base: number; dexterityBonus: boolean; maxBonus: number | null } | null;
  damage?: { dice: string; type: string | null } | null;
}

export interface InventoryItem {
  id: number;
  equipment: { id: number; externalId: string; name: string; category: string | null };
  equipped: boolean;
}

export interface EquipmentArmorClass {
  total: number;
  base: number;
  armorName: string | null;
  dexterityModifier: number;
  shieldBonus: number;
  shieldName: string | null;
}
