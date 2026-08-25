import React, { useState, useEffect, useRef } from 'react';
import { ImageAdjustments, DEFAULT_ADJUSTMENTS, processImageWithPipeline } from '../utils/imagePipeline';
import { BsSolidIcon } from './BootstrapIcons';

interface ImageEditorWorkspaceProps {
  initialImage?: string;
  onApplyToCanvas?: (processedDataUrl: string) => void;
  onClose?: () => void;
}

const SAMPLE_ASSETS = [
  { id: 'asset-1', name: 'Nebulosa Void', url: 'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?w=1200&auto=format&fit=crop&q=80' },
  { id: 'asset-2', name: 'Superficie Lunar', url: 'https://images.unsplash.com/photo-1522030299830-16b8d3d049fe?w=1200&auto=format&fit=crop&q=80' },
  { id: 'asset-3', name: 'Cielo Estrellado', url: 'https://images.unsplash.com/photo-1507499739999-097706ad8914?w=1200&auto=format&fit=crop&q=80' },
  { id: 'asset-4', name: 'Corona Solar', url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&auto=format&fit=crop&q=80' },
];

export const ImageEditorWorkspace: React.FC<ImageEditorWorkspaceProps> = ({
  initialImage = SAMPLE_ASSETS[0].url,
  onApplyToCanvas,
  onClose,
}) => {
  const [currentImg, setCurrentImg] = useState<string>(initialImage);
  const [adjustments, setAdjustments] = useState<ImageAdjustments>(DEFAULT_ADJUSTMENTS);
  const [history, setHistory] = useState<ImageAdjustments[]>([]);
  const [future, setFuture] = useState<ImageAdjustments[]>([]);
  
  const [processedUrl, setProcessedUrl] = useState<string>(initialImage);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'adjust' | 'filters' | 'geometry' | 'assets'>('adjust');
  const [showBeforeAfter, setShowBeforeAfter] = useState<boolean>(false);
  const [zoom, setZoom] = useState<number>(1);
  const [assetModalOpen, setAssetModalOpen] = useState<boolean>(false);

  // Process image whenever adjustments or currentImg changes
  useEffect(() => {
    let isMounted = true;
    setIsProcessing(true);
    processImageWithPipeline(currentImg, adjustments)
      .then((res) => {
        if (isMounted) {
          setProcessedUrl(res);
          setIsProcessing(false);
        }
      })
      .catch((err) => {
        console.error('Error processing image pipeline:', err);
        if (isMounted) setIsProcessing(false);
      });
    return () => {
      isMounted = false;
    };
  }, [currentImg, adjustments]);

  const updateAdjustments = (partial: Partial<ImageAdjustments>) => {
    setHistory((prev) => [...prev, adjustments]);
    setFuture([]);
    setAdjustments((prev) => ({ ...prev, ...partial }));
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    const last = history[history.length - 1];
    setFuture((prev) => [adjustments, ...prev]);
    setHistory((prev) => prev.slice(0, prev.length - 1));
    setAdjustments(last);
  };

  const handleRedo = () => {
    if (future.length === 0) return;
    const next = future[0];
    setHistory((prev) => [...prev, adjustments]);
    setFuture((prev) => prev.slice(1));
    setAdjustments(next);
  };

  const handleReset = () => {
    updateAdjustments(DEFAULT_ADJUSTMENTS);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      if (evt.target?.result) {
        setCurrentImg(evt.target.result as string);
        handleReset();
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[#050505] text-white font-mono overflow-hidden">
      {/* Top Header Bar */}
      <header className="h-14 flex items-center justify-between px-6 border-b border-[#1f1f1f] bg-[#0a0a0a]">
        <div className="flex items-center space-x-3">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#141414] border border-[#2b2b2b] text-white">
            <BsSolidIcon name="bi-sliders" size={15} color="#ffffff" />
          </span>
          <div>
            <h2 className="text-xs font-bold tracking-widest uppercase font-sans">WORKSPACE DE EDICIÓN DE IMÁGENES</h2>
            <p className="text-[10px] text-[#888888]">Pipeline no destructivo con ajustes en tiempo real</p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={handleUndo}
            disabled={history.length === 0}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#222222] bg-[#111111] text-[#a0a0a0] hover:text-white disabled:opacity-30 transition"
            title="Deshacer"
          >
            <BsSolidIcon name="bi-arrow-counterclockwise" size={13} color="#ffffff" />
          </button>
          <button
            onClick={handleRedo}
            disabled={future.length === 0}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#222222] bg-[#111111] text-[#a0a0a0] hover:text-white disabled:opacity-30 transition"
            title="Rehacer"
          >
            <BsSolidIcon name="bi-arrow-clockwise" size={13} color="#ffffff" />
          </button>

          <div className="h-4 w-px bg-[#262626] mx-1" />

          <label className="flex items-center space-x-2 rounded-lg bg-[#141414] border border-[#2a2a2a] px-3 py-1.5 text-xs text-white hover:bg-[#1a1a1a] cursor-pointer transition">
            <BsSolidIcon name="bi-upload" size={13} color="#ffffff" />
            <span>Importar</span>
            <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
          </label>

          <button
            onClick={() => setAssetModalOpen(true)}
            className="flex items-center space-x-2 rounded-lg bg-[#141414] border border-[#2a2a2a] px-3 py-1.5 text-xs text-white hover:bg-[#1a1a1a] transition"
          >
            <BsSolidIcon name="bi-images" size={13} color="#ffffff" />
            <span>Assets</span>
          </button>

          {onApplyToCanvas && (
            <button
              onClick={() => {
                onApplyToCanvas(processedUrl);
                if (onClose) onClose();
              }}
              className="flex items-center space-x-2 rounded-lg bg-white px-4 py-1.5 text-xs font-bold text-black hover:bg-neutral-200 transition shadow"
            >
              <BsSolidIcon name="bi-check2" size={14} color="#000000" />
              <span>Aplicar al Canvas</span>
            </button>
          )}

          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#888888] hover:text-white hover:bg-[#151515] transition"
            title="Cerrar"
          >
            <BsSolidIcon name="bi-x-lg" size={14} color="#ffffff" />
          </button>
        </div>
      </header>

      {/* Main Workspace Body */}
      <div className="flex flex-1 min-h-0 relative">
        {/* Canvas Viewport */}
        <div className="flex-1 flex flex-col items-center justify-center bg-[#030303] relative p-8 overflow-auto select-none">
          <div className="absolute top-4 left-4 flex items-center space-x-2 z-10 bg-[#0c0c0c]/90 border border-[#222] px-3 py-1.5 rounded-lg text-[10px] text-[#999]">
            <span>Zoom: {Math.round(zoom * 100)}%</span>
            <button onClick={() => setZoom(z => Math.max(0.4, z - 0.2))} className="hover:text-white px-1">-</button>
            <button onClick={() => setZoom(1)} className="hover:text-white px-1">1:1</button>
            <button onClick={() => setZoom(z => Math.min(3, z + 0.2))} className="hover:text-white px-1">+</button>
          </div>

          <div className="absolute top-4 right-4 z-10">
            <button
              onMouseDown={() => setShowBeforeAfter(true)}
              onMouseUp={() => setShowBeforeAfter(false)}
              onTouchStart={() => setShowBeforeAfter(true)}
              onTouchEnd={() => setShowBeforeAfter(false)}
              className="rounded-lg border border-[#333] bg-[#141414] px-3 py-1.5 text-[10px] tracking-wider uppercase text-white shadow hover:bg-[#222]"
            >
              Mantener para ver Antes
            </button>
          </div>

          <div 
            className="relative shadow-2xl transition-transform duration-75 flex items-center justify-center max-w-full max-h-full"
            style={{ transform: `scale(${zoom})` }}
          >
            {isProcessing && (
              <div className="absolute inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-20">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
              </div>
            )}
            <img
              src={showBeforeAfter ? currentImg : processedUrl}
              alt="Workspace Viewport"
              className="max-h-[70vh] max-w-[70vw] object-contain rounded border border-[#222]"
            />
          </div>
        </div>

        {/* Right Inspector Panel */}
        <aside className="w-80 flex-shrink-0 border-l border-[#1f1f1f] bg-[#080808] flex flex-col">
          {/* Tabs */}
          <div className="grid grid-cols-4 border-b border-[#1b1b1b] bg-[#0c0c0c] text-center text-[10px] uppercase font-bold tracking-wider">
            {[
              { id: 'adjust', label: 'Luz' },
              { id: 'filters', label: 'Filtros' },
              { id: 'geometry', label: 'Geometría' },
              { id: 'assets', label: 'Assets' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`py-3 transition border-b-2 ${
                  activeTab === tab.id
                    ? 'border-white text-white bg-[#141414]'
                    : 'border-transparent text-[#777] hover:text-[#bbb]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <div className="flex-1 overflow-y-auto p-5 space-y-5">
            {activeTab === 'adjust' && (
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-xs uppercase tracking-widest text-[#999] font-bold">Ajustes de Luz y Color</span>
                  <button onClick={handleReset} className="text-[10px] text-[#ff4444] hover:underline">Resetear</button>
                </div>

                {[
                  { key: 'brightness', label: 'Brillo', min: -100, max: 100 },
                  { key: 'contrast', label: 'Contraste', min: -100, max: 100 },
                  { key: 'saturation', label: 'Saturación', min: -100, max: 100 },
                  { key: 'exposure', label: 'Exposición', min: -100, max: 100 },
                  { key: 'temperature', label: 'Temperatura', min: -100, max: 100 },
                ].map((item) => (
                  <div key={item.key} className="space-y-1.5">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-[#bbb]">{item.label}</span>
                      <span className="text-white font-mono">{(adjustments as any)[item.key]}</span>
                    </div>
                    <input
                      type="range"
                      min={item.min}
                      max={item.max}
                      value={(adjustments as any)[item.key]}
                      onChange={(e) => updateAdjustments({ [item.key]: Number(e.target.value) })}
                      className="w-full accent-white h-1 bg-[#222] rounded cursor-pointer"
                    />
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'filters' && (
              <div className="space-y-4">
                <span className="text-xs uppercase tracking-widest text-[#999] font-bold">Filtros Prediseñados</span>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'normal', name: 'Normal' },
                    { id: 'mono', name: 'Monocromo' },
                    { id: 'sepia', name: 'Sepia' },
                    { id: 'invert', name: 'Invertido' },
                    { id: 'cosmic', name: 'Cósmico Cyan' },
                    { id: 'solar', name: 'Cálido Solar' },
                    { id: 'night', name: 'Nocturno' },
                  ].map((f) => (
                    <button
                      key={f.id}
                      onClick={() => updateAdjustments({ filter: f.id as any })}
                      className={`p-3 rounded-xl border text-left text-xs font-medium transition ${
                        adjustments.filter === f.id
                          ? 'border-white bg-white text-black font-bold'
                          : 'border-[#222] bg-[#101010] text-[#ccc] hover:border-[#444]'
                      }`}
                    >
                      {f.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'geometry' && (
              <div className="space-y-4">
                <span className="text-xs uppercase tracking-widest text-[#999] font-bold">Rotación y Geometría</span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => updateAdjustments({ rotation: (adjustments.rotation + 90) % 360 })}
                    className="p-3 rounded-xl border border-[#222] bg-[#101010] text-xs text-center hover:border-white transition"
                  >
                    ↻ Rotar 90°
                  </button>
                  <button
                    onClick={() => updateAdjustments({ scale: adjustments.scale === 1 ? 1.25 : 1 })}
                    className="p-3 rounded-xl border border-[#222] bg-[#101010] text-xs text-center hover:border-white transition"
                  >
                    🔍 Escala ({Math.round(adjustments.scale * 100)}%)
                  </button>
                  <button
                    onClick={() => updateAdjustments({ flipH: !adjustments.flipH })}
                    className={`p-3 rounded-xl border text-xs text-center transition ${adjustments.flipH ? 'border-white bg-white text-black font-bold' : 'border-[#222] bg-[#101010] text-[#ccc]'}`}
                  >
                    ↔ Volteo H
                  </button>
                  <button
                    onClick={() => updateAdjustments({ flipV: !adjustments.flipV })}
                    className={`p-3 rounded-xl border text-xs text-center transition ${adjustments.flipV ? 'border-white bg-white text-black font-bold' : 'border-[#222] bg-[#101010] text-[#ccc]'}`}
                  >
                    ↕ Volteo V
                  </button>
                </div>

                <div className="space-y-1.5 pt-4 border-t border-[#1b1b1b]">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-[#bbb]">Opacidad</span>
                    <span className="text-white font-mono">{Math.round(adjustments.opacity * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0.1}
                    max={1}
                    step={0.05}
                    value={adjustments.opacity}
                    onChange={(e) => updateAdjustments({ opacity: Number(e.target.value) })}
                    className="w-full accent-white h-1 bg-[#222] rounded cursor-pointer"
                  />
                </div>
              </div>
            )}

            {activeTab === 'assets' && (
              <div className="space-y-4">
                <span className="text-xs uppercase tracking-widest text-[#999] font-bold">Galería de Assets</span>
                <div className="grid grid-cols-2 gap-2">
                  {SAMPLE_ASSETS.map((asset) => (
                    <div
                      key={asset.id}
                      onClick={() => {
                        setCurrentImg(asset.url);
                        handleReset();
                      }}
                      className="group cursor-pointer rounded-xl border border-[#222] bg-[#101010] p-2 hover:border-white transition"
                    >
                      <div className="h-20 rounded-lg overflow-hidden bg-black mb-2">
                        <img src={asset.url} alt={asset.name} className="w-full h-full object-cover group-hover:scale-105 transition" />
                      </div>
                      <div className="text-[11px] font-medium text-white truncate">{asset.name}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* Asset Modal */}
      {assetModalOpen && (
        <div className="fixed inset-0 z-60 bg-black/80 backdrop-blur-md flex items-center justify-center p-6">
          <div className="w-full max-w-2xl rounded-2xl border border-[#262626] bg-[#0c0c0c] p-6 space-y-6 shadow-2xl">
            <div className="flex justify-between items-center border-b border-[#222] pb-4">
              <h3 className="text-sm font-bold uppercase tracking-wider">Seleccionar Asset o Textura</h3>
              <button onClick={() => setAssetModalOpen(false)} className="text-[#888] hover:text-white">✕</button>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {SAMPLE_ASSETS.map((asset) => (
                <div
                  key={asset.id}
                  onClick={() => {
                    setCurrentImg(asset.url);
                    handleReset();
                    setAssetModalOpen(false);
                  }}
                  className="group cursor-pointer rounded-xl border border-[#222] bg-[#141414] p-3 hover:border-white transition flex items-center space-x-4"
                >
                  <img src={asset.url} alt={asset.name} className="w-16 h-16 rounded-lg object-cover" />
                  <div>
                    <div className="text-xs font-bold text-white">{asset.name}</div>
                    <div className="text-[10px] text-[#888]">Textura astronómica HD</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
