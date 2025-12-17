import React, { useState, useEffect, useRef, useCallback } from 'react';
import { ItemType, RoomItem } from './types';
import CreateModal from './components/CreateModal';

const INITIAL_ROOM_WIDTH = 1200;
const INITIAL_ROOM_HEIGHT = 1200;

export default function App() {
  const [items, setItems] = useState<RoomItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [createType, setCreateType] = useState<ItemType>(ItemType.FURNITURE);
  const [dragInfo, setDragInfo] = useState<{ id: string, startX: number, startY: number, initialItemX: number, initialItemY: number } | null>(null);
  const [scale, setScale] = useState(0.8);
  
  // Room container ref for bounds checking
  const roomRef = useRef<HTMLDivElement>(null);
  
  // Interaction Refs
  const hoveredPetIdRef = useRef<string | null>(null);
  const rubDistanceRef = useRef<number>(0);

  // --- Pet Logic Loop ---
  useEffect(() => {
    let animationFrameId: number;

    const updatePets = () => {
      setItems(prevItems => {
        return prevItems.map(item => {
          // Skip if not a pet or missing velocity
          if (item.type !== ItemType.PET || !item.vx || !item.vy) return item;
          
          // Don't move if dragging this specific pet
          if (dragInfo?.id === item.id) return item;

          // Don't move if hovering over this pet (petting)
          if (hoveredPetIdRef.current === item.id) return item;

          let newX = item.x + item.vx;
          let newY = item.y + item.vy;
          let newVx = item.vx;
          let newVy = item.vy;

          // Boundary checks (bounce)
          // Assume pet size is roughly w/h
          const rightBound = (INITIAL_ROOM_WIDTH) - item.width;
          const bottomBound = (INITIAL_ROOM_HEIGHT) - item.height;

          if (newX <= 0) {
            newX = 0;
            newVx = Math.abs(newVx);
          } else if (newX >= rightBound) {
            newX = rightBound;
            newVx = -Math.abs(newVx);
          }

          if (newY <= 0) {
            newY = 0;
            newVy = Math.abs(newVy);
          } else if (newY >= bottomBound) {
            newY = bottomBound;
            newVy = -Math.abs(newVy);
          }

          // Randomly change direction occasionally
          const now = Date.now();
          if (now - (item.lastMoveChange || 0) > 2000 && Math.random() < 0.02) {
             newVx = (Math.random() - 0.5) * 2;
             newVy = (Math.random() - 0.5) * 2;
             return { ...item, x: newX, y: newY, vx: newVx, vy: newVy, lastMoveChange: now };
          }

          return { ...item, x: newX, y: newY, vx: newVx, vy: newVy };
        });
      });
      animationFrameId = requestAnimationFrame(updatePets);
    };

    animationFrameId = requestAnimationFrame(updatePets);
    return () => cancelAnimationFrame(animationFrameId);
  }, [dragInfo]); // Re-bind if drag status changes

  // --- Actions ---

  const handleCreate = (type: ItemType) => {
    setCreateType(type);
    setModalOpen(true);
  };

  const addAsset = (imgSrc: string, type: ItemType = createType) => {
    const newItem: RoomItem = {
      id: crypto.randomUUID(),
      type: type,
      x: INITIAL_ROOM_WIDTH / 2 - 50,
      y: INITIAL_ROOM_HEIGHT / 2 - 50,
      width: 100,
      height: 100,
      imageSrc: imgSrc,
      rotation: 0,
      // Pet defaults
      vx: type === ItemType.PET ? 1 : 0,
      vy: type === ItemType.PET ? 0.5 : 0,
      lastMoveChange: Date.now()
    };
    setItems([...items, newItem]);
    setSelectedId(newItem.id);
  };

  const deleteSelected = () => {
    if (selectedId) {
      setItems(items.filter(i => i.id !== selectedId));
      setSelectedId(null);
    }
  };

  const updateSelected = (updates: Partial<RoomItem>) => {
    if (!selectedId) return;
    setItems(items.map(i => i.id === selectedId ? { ...i, ...updates } : i));
  };

  // --- Save / Load ---
  
  const handleSaveRoom = () => {
    const data = JSON.stringify(items);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sketchroom-layout.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleLoadRoom = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = event.target?.result as string;
        const loadedItems = JSON.parse(json);
        if (Array.isArray(loadedItems)) {
            setItems(loadedItems);
            setSelectedId(null);
        }
      } catch (err) {
        alert("Failed to load room file.");
      }
    };
    reader.readAsText(file);
  };

  // --- Interaction & Petting ---

  const handlePetEnter = (id: string) => {
    hoveredPetIdRef.current = id;
    rubDistanceRef.current = 0;
  };

  const handlePetLeave = () => {
    hoveredPetIdRef.current = null;
  };

  const handlePetMouseMove = (e: React.MouseEvent, id: string) => {
    if (hoveredPetIdRef.current !== id) return;

    // Accumulate distance moved while hovering
    rubDistanceRef.current += Math.hypot(e.movementX, e.movementY);

    // Threshold for "rubbing/petting" action
    if (rubDistanceRef.current > 150) {
        triggerHappyPet(id);
        rubDistanceRef.current = 0; // Reset counter
    }
  };

  const triggerHappyPet = (id: string) => {
      setItems(prev => {
          const item = prev.find(i => i.id === id);
          if (item?.isHappy) return prev; // Don't restart if already playing
          return prev.map(i => i.id === id ? { ...i, isHappy: true } : i);
      });

      // Reset happiness after animation
      setTimeout(() => {
        setItems(prev => prev.map(i => i.id === id ? { ...i, isHappy: false } : i));
      }, 600);
  };

  const handleItemMouseDown = (e: React.MouseEvent, item: RoomItem) => {
    e.stopPropagation(); // Stop bubbling to background
    e.preventDefault(); // Prevent native drag
    
    // Select item
    setSelectedId(item.id);
    
    // Start Drag
    if (e.button === 0) { // Only drag on left click
        setDragInfo({
            id: item.id,
            startX: e.clientX,
            startY: e.clientY,
            initialItemX: item.x,
            initialItemY: item.y
        });
    }
  };

  const handleItemClick = (e: React.MouseEvent) => {
      // Prevent click from bubbling to background when mouse goes Up
      e.stopPropagation(); 
  }

  // --- Drag & Drop ---

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!dragInfo) return;

    // Adjust dx/dy by scale factor so drag speed matches mouse speed at any zoom level
    const dx = (e.clientX - dragInfo.startX) / scale;
    const dy = (e.clientY - dragInfo.startY) / scale;

    setItems(prev => prev.map(item => {
      if (item.id !== dragInfo.id) return item;
      return {
        ...item,
        x: dragInfo.initialItemX + dx,
        y: dragInfo.initialItemY + dy
      };
    }));
  }, [dragInfo, scale]);

  const handleMouseUp = () => {
    setDragInfo(null);
  };

  const handleBgClick = () => {
    setSelectedId(null);
  };

  const selectedItem = items.find(i => i.id === selectedId);

  return (
    <div 
      className="w-full h-screen flex flex-col items-center bg-gray-50 select-none overflow-hidden"
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
    >
      <header className="w-full p-4 flex items-center justify-between border-b-4 border-black bg-white z-10 shrink-0">
        <h1 className="text-2xl font-black tracking-tighter italic">SKETCHROOM // LIVE</h1>
        
        <div className="flex gap-2 items-center">
             {/* Load Button (Hidden Input) */}
             <label className="cursor-pointer px-4 py-2 border-2 border-black font-bold hover:bg-gray-200 text-sm">
                LOAD
                <input type="file" accept=".json" onChange={handleLoadRoom} className="hidden" />
             </label>
             <button onClick={handleSaveRoom} className="px-4 py-2 border-2 border-black font-bold hover:bg-gray-200 text-sm">
                SAVE
             </button>
        </div>

        <div className="flex gap-4">
           {selectedItem && (
             <div className="flex items-center gap-2 mr-4 bg-yellow-300 border-2 border-black px-3 py-1 animate-pulse">
                <span className="font-bold text-xs uppercase">SELECTED: {selectedItem.type}</span>
             </div>
           )}
           <button 
             onClick={() => handleCreate(ItemType.FURNITURE)}
             className="px-4 py-2 border-2 border-black font-bold hover:bg-black hover:text-white transition-colors text-sm"
           >
             + CUSTOM FURNITURE
           </button>
           <button 
             onClick={() => handleCreate(ItemType.PET)}
             className="px-4 py-2 border-2 border-black font-bold hover:bg-black hover:text-white transition-colors text-sm"
           >
             + CUSTOM PET
           </button>
        </div>
      </header>

      <main className="flex-1 w-full flex overflow-hidden">
        {/* ROOM VIEW CONTAINER */}
        <div className="flex-1 relative bg-gray-200 overflow-hidden flex flex-col">
          
          {/* Zoom Controls */}
          <div className="absolute top-4 left-4 z-30 flex flex-col gap-2 bg-white border-2 border-black p-2 shadow-lg">
             <button onClick={() => setScale(s => Math.min(s + 0.1, 2))} className="w-8 h-8 flex items-center justify-center font-bold border border-black hover:bg-gray-100">+</button>
             <span className="text-center text-xs font-mono">{Math.round(scale * 100)}%</span>
             <button onClick={() => setScale(s => Math.max(s - 0.1, 0.2))} className="w-8 h-8 flex items-center justify-center font-bold border border-black hover:bg-gray-100">-</button>
          </div>

          <div className="flex-1 overflow-auto flex items-center justify-center relative p-20">
             {/* Scalable Room Wrapper */}
             <div style={{ 
                 transform: `scale(${scale})`, 
                 transformOrigin: 'center center',
                 transition: 'transform 0.1s ease-out'
             }}>
                <div 
                    ref={roomRef}
                    className="relative bg-white border-4 border-black shadow-[16px_16px_0px_0px_rgba(0,0,0,1)]"
                    style={{ 
                    width: INITIAL_ROOM_WIDTH, 
                    height: INITIAL_ROOM_HEIGHT,
                    /* Gray Dots Background */
                    backgroundImage: 'radial-gradient(#ccc 2px, transparent 2px)',
                    backgroundSize: '24px 24px'
                    }}
                    onClick={handleBgClick}
                >
                    {items.map(item => (
                    <div
                        key={item.id}
                        onMouseDown={(e) => handleItemMouseDown(e, item)}
                        onClick={handleItemClick}
                        onMouseEnter={() => item.type === ItemType.PET && handlePetEnter(item.id)}
                        onMouseLeave={() => item.type === ItemType.PET && handlePetLeave()}
                        onMouseMove={(e) => {
                            // Propagate for global drag, but handle local rubbing
                            if (item.type === ItemType.PET) handlePetMouseMove(e, item.id);
                        }}
                        style={{
                            position: 'absolute',
                            left: item.x,
                            top: item.y,
                            width: item.width,
                            height: item.height,
                            transform: `rotate(${item.rotation}deg) scaleX(${item.vx && item.vx < 0 ? -1 : 1})`,
                            zIndex: selectedId === item.id ? 50 : 10,
                            cursor: 'grab'
                        }}
                        className={`group ${selectedId === item.id ? 'ring-2 ring-blue-500 ring-offset-4' : ''} ${item.isHappy ? 'animate-happy-jump' : ''}`}
                    >
                        {/* Image: Use mix-blend-mode multiply to make white backgrounds transparent for AI images */}
                        <img 
                            src={item.imageSrc} 
                            alt={item.type} 
                            className="w-full h-full object-contain pointer-events-none drop-shadow-lg"
                            style={{ mixBlendMode: 'multiply' }} 
                            draggable={false}
                        />
                    </div>
                    ))}
                </div>
             </div>
          </div>
        </div>

        {/* SIDEBAR PROPERTIES */}
        <aside className="w-80 border-l-4 border-black bg-white p-6 flex flex-col gap-6 z-20 shadow-xl overflow-y-auto">
           <h3 className="font-black text-xl border-b-4 border-black pb-2">PROPERTIES</h3>
           
           {selectedItem ? (
             <div className="flex flex-col gap-6 animate-fadeIn">
                <div className="bg-gray-100 p-4 border-2 border-black relative">
                   <img 
                        src={selectedItem.imageSrc} 
                        className="w-full h-32 object-contain bg-white border border-black mb-2" 
                        alt="Preview"
                        style={{ mixBlendMode: 'multiply' }}
                   />
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold mb-1">SIZE</label>
                    <input 
                      type="range" 
                      min="50" 
                      max="600" 
                      value={selectedItem.width}
                      onChange={(e) => {
                        const s = Number(e.target.value);
                        updateSelected({ width: s, height: s });
                      }}
                      className="w-full accent-black"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold mb-1">ROTATION</label>
                    <input 
                      type="range" 
                      min="0" 
                      max="360" 
                      value={selectedItem.rotation}
                      onChange={(e) => updateSelected({ rotation: Number(e.target.value) })}
                      className="w-full accent-black"
                    />
                  </div>

                  {selectedItem.type === ItemType.PET && (
                    <div className="p-2 border-2 border-dashed border-gray-400 bg-gray-50 text-xs text-center">
                       Hover to stop. Rub (move mouse back and forth) to pet!
                    </div>
                  )}

                  <button 
                    onClick={deleteSelected}
                    className="w-full py-3 bg-red-500 text-white font-bold border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[1px] hover:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] active:translate-y-[4px] active:shadow-none transition-all"
                  >
                    DELETE ITEM
                  </button>
                </div>
             </div>
           ) : (
             <div className="flex-1 flex flex-col items-center justify-center text-gray-400 text-center border-2 border-dashed border-gray-300 p-4">
               <span className="text-4xl mb-2">↖</span>
               <p className="font-bold">Select an item to edit</p>
             </div>
           )}
        </aside>
      </main>

      <CreateModal 
        isOpen={modalOpen} 
        onClose={() => setModalOpen(false)}
        onAssetCreated={addAsset}
        type={createType}
      />
    </div>
  );
}