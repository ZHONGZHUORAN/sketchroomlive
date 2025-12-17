
import React, { useState } from 'react';
import { generateSketchAsset } from '../services/geminiService';
import DrawingPad from './DrawingPad';
import { ItemType } from '../types';

interface CreateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAssetCreated: (imgSrc: string) => void;
  type: ItemType;
}

const CreateModal: React.FC<CreateModalProps> = ({ isOpen, onClose, onAssetCreated, type }) => {
  const [mode, setMode] = useState<'draw' | 'ai'>('draw');
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setIsGenerating(true);
    setError('');
    try {
      const img = await generateSketchAsset(prompt, type);
      onAssetCreated(img);
      setPrompt('');
      onClose();
    } catch (e) {
      setError('Failed to generate. Try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] w-full max-w-md p-6 relative">
        <button 
            onClick={onClose}
            className="absolute top-2 right-2 w-8 h-8 flex items-center justify-center font-bold border-2 border-black hover:bg-black hover:text-white transition-colors"
        >
            X
        </button>
        
        <h2 className="text-2xl font-black mb-6 uppercase text-center border-b-4 border-black pb-2">
            Create {type}
        </h2>

        {/* Tabs */}
        <div className="flex mb-6 border-b-2 border-black">
          <button
            onClick={() => setMode('draw')}
            className={`flex-1 py-2 font-bold text-center transition-colors ${
              mode === 'draw' ? 'bg-black text-white' : 'hover:bg-gray-100'
            }`}
          >
            HAND DRAW
          </button>
          <button
            onClick={() => setMode('ai')}
            className={`flex-1 py-2 font-bold text-center transition-colors ${
              mode === 'ai' ? 'bg-black text-white' : 'hover:bg-gray-100'
            }`}
          >
            AI GENERATE
          </button>
        </div>

        {mode === 'draw' ? (
          <DrawingPad onSave={(src) => { onAssetCreated(src); onClose(); }} onCancel={onClose} />
        ) : (
          <div className="flex flex-col gap-4">
            <p className="text-sm font-medium">Describe the {type} you want. The AI will sketch it for you.</p>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder={`e.g., A vintage armchair...`}
              className="w-full border-2 border-black p-3 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-black"
              rows={4}
            />
            {error && <p className="text-red-600 font-bold text-sm">{error}</p>}
            
            <button
              onClick={handleGenerate}
              disabled={isGenerating || !prompt.trim()}
              className="w-full py-3 border-2 border-black bg-black text-white font-bold shadow-[4px_4px_0px_0px_rgba(0,0,0,0.5)] active:translate-y-[4px] active:shadow-none transition-all disabled:opacity-50 disabled:active:translate-y-0"
            >
              {isGenerating ? 'SKETCHING...' : 'GENERATE'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default CreateModal;
