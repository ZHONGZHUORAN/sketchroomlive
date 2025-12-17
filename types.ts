export enum ItemType {
  FURNITURE = 'furniture',
  PET = 'pet'
}

export interface Coordinates {
  x: number;
  y: number;
}

export interface RoomItem {
  id: string;
  type: ItemType;
  x: number;
  y: number;
  width: number;
  height: number;
  imageSrc: string;
  rotation: number;
  // Pet specific
  vx?: number;
  vy?: number;
  lastMoveChange?: number;
  isHappy?: boolean;
}

export interface Size {
  width: number;
  height: number;
}