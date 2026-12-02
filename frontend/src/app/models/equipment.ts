export interface EquipmentDetail {
  index: string;
  name: string;
  category: string | null;
  armorCategory: string | null;
  twoHanded: boolean;
  weight: number | null;
  description: string[] | null;
}

export interface InventoryItem {
  id: number;
  equipment: { id: number; externalId: string; name: string; category: string };
  quantity: number;
  equipped: boolean;
}
