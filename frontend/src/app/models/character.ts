export interface CharacterInput {
  name: string;
  race: string;
  characterClass: string;
  level: number;
  strength: number;
  dexterity: number;
  constitution: number;
  intelligence: number;
  wisdom: number;
  charisma: number;
}

export interface Character extends CharacterInput { id: number; createdAt: string; }
