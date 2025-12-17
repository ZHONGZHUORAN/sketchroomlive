import React from 'react';
import { ItemType } from '../types';

// Simple SVG data URIs for sketch-style assets
const PRESETS = [
  {
    name: 'Sofa',
    type: ItemType.FURNITURE,
    src: `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' fill='none' stroke='black' stroke-width='3'><rect x='10' y='40' width='80' height='40' rx='5'/><path d='M10 40 L10 20 L90 20 L90 40'/><path d='M25 40 L25 70'/><path d='M75 40 L75 70'/></svg>`
  },
  {
    name: 'Table',
    type: ItemType.FURNITURE,
    src: `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' fill='none' stroke='black' stroke-width='3'><ellipse cx='50' cy='30' rx='40' ry='20'/><path d='M20 40 L20 80'/><path d='M80 40 L80 80'/><path d='M50 50 L50 80'/></svg>`
  },
  {
    name: 'Plant',
    type: ItemType.FURNITURE,
    src: `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' fill='none' stroke='black' stroke-width='3'><path d='M50 80 L50 40'/><path d='M50 80 Q30 80 30 60'/><path d='M50 80 Q70 80 70 60'/><ellipse cx='50' cy='30' rx='15' ry='20'/><ellipse cx='30' cy='40' rx='15' ry='10' transform='rotate(-30 30 40)'/><ellipse cx='70' cy='40' rx='15' ry='10' transform='rotate(30 70 40)'/></svg>`
  },
  {
    name: 'Bed',
    type: ItemType.FURNITURE,
    src: `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' fill='none' stroke='black' stroke-width='3'><rect x='10' y='20' width='80' height='70' rx='2'/><rect x='15' y='25' width='30' height='20' rx='2'/><rect x='55' y='25' width='30' height='20' rx='2'/><path d='M10 50 L90 50'/></svg>`
  },
  {
    name: 'Rug',
    type: ItemType.FURNITURE,
    src: `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' fill='none' stroke='black' stroke-width='2' stroke-dasharray='4 2'><ellipse cx='50' cy='50' rx='45' ry='30'/><ellipse cx='50' cy='50' rx='35' ry='20'/></svg>`
  }
];

interface PresetLibraryProps {
  onSelect: (imgSrc: string, type: ItemType) => void;
}

const PresetLibrary: React.FC<PresetLibraryProps> = ({ onSelect }) => {
  return (
    <div className="grid grid-cols-2 gap-2">
      {PRESETS.map((preset, idx) => (
        <button
          key={idx}
          onClick={() => onSelect(preset.src, preset.type)}
          className="border-2 border-black p-2 hover:bg-gray-100 flex flex-col items-center gap-1 bg-white"
        >
          <img src={preset.src} alt={preset.name} className="w-12 h-12 object-contain" />
          <span className="text-[10px] font-bold uppercase">{preset.name}</span>
        </button>
      ))}
    </div>
  );
};

export default PresetLibrary;