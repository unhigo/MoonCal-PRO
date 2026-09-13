import React, { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, X, ExternalLink, Activity, Sparkles } from 'lucide-react';

export interface CatalogProduct {
  title: string;
  price: string;
  sales: string;
  imageUrl: string;
  link: string;
}

export const CATALOG_PRODUCTS: CatalogProduct[] = [
  {
    title: 'Luz Proyector Atmósfera RGB',
    price: '0,72',
    sales: '2.1K+ Ventas',
    imageUrl: 'https://img.kwcdn.com/product/fancy/ddd14bf8-e180-4ac9-9c30-1f7f47ec316a.jpg?imageView2/2/w/500/q/70/format/avif',
    link: 'https://temu.to/k/epkvxgkw7pj',
  },
  {
    title: 'Prisma Vidrio Reflexión',
    price: '2,59',
    sales: '4.6K+ Ventas',
    imageUrl: 'https://img.kwcdn.com/product/open/5c44c9f3d2d849aba980cf5fa734a74f-goods.jpeg?imageView2/2/w/500/q/70/format/avif',
    link: 'https://temu.to/k/eoyh6cw2mez',
  },
  {
    title: 'Cristal Forma Gafas Moda',
    price: '1,48',
    sales: '48K+ Ventas',
    imageUrl: 'https://img.kwcdn.com/product/fancy/521f05c6-7988-4573-b011-d1ffb552b0b0.jpg?imageView2/2/w/500/q/70/format/avif',
    link: 'https://temu.to/k/ebxiybyg5kk',
  },
  {
    title: 'Letreros Metal Vintage UFO',
    price: '22,86',
    sales: '655 Ventas',
    imageUrl: 'https://img.kwcdn.com/product/fancy/e3c6482c-bbfc-4669-ba75-1c462ce85ce3.jpg?imageView2/2/w/500/q/70/format/avif',
    link: 'https://temu.to/k/e9ym9pu3ico',
  },
  {
    title: 'Arte Abducción Vaca',
    price: '8,71',
    sales: '954 Ventas',
    imageUrl: 'https://img.kwcdn.com/product/open/f3b1e8908e374f85936fbb8f804c2b79-goods.jpeg?imageView2/2/w/500/q/70/format/avif',
    link: 'https://temu.to/k/ewjy4v7oect',
  },
  {
    title: 'Gafas Vintage Square',
    price: '4,62',
    sales: '524 Ventas',
    imageUrl: 'https://img.kwcdn.com/product/fancy/1265212c-25bb-4173-89e8-9ee310403d23.jpg?imageView2/2/w/500/q/70/format/avif',
    link: 'https://temu.to/k/e378yzf0slf',
  },
  {
    title: 'Estatua Astronauta Resina',
    price: '18,18',
    sales: '322 Ventas',
    imageUrl: 'https://img.kwcdn.com/product/fancy/8f51f62f-266d-4808-b7aa-775d650de503.jpg?imageView2/2/w/500/q/70/format/avif',
    link: 'https://temu.to/k/e20sz7626rs',
  },
  {
    title: 'Luz Nocturna Astronauta',
    price: '5,00',
    sales: '494 Ventas',
    imageUrl: 'https://img.kwcdn.com/product/fancy/e25b2cd4-1a04-44ce-b158-4e53f9f94aaa.jpg?imageView2/2/w/500/q/70/format/avif',
    link: 'https://temu.to/k/e0hgg5cbzre',
  },
  {
    title: 'Letrero Neón Luna',
    price: '26,15',
    sales: 'Disponible',
    imageUrl: 'https://img.kwcdn.com/product/open/2024-03-28/1711608026942-9fd7dceedef94a1b87f14a3419307ee4-goods.jpeg?imageView2/2/w/500/q/70/format/avif',
    link: 'https://temu.to/k/efgooufvvbw',
  },
  {
    title: 'Reloj Bola Magnético',
    price: '6,54',
    sales: '5K+ Ventas',
    imageUrl: 'https://img.kwcdn.com/product/fancy/2a597e83-4df0-4d55-8056-566d9882eb5b.jpg?imageView2/2/w/500/q/70/format/avif',
    link: 'https://temu.to/k/ezmged7v1b6',
  },
  {
    title: 'Bloques Sistema Solar',
    price: '11,72',
    sales: '136 Ventas',
    imageUrl: 'https://img.kwcdn.com/product/fancy/25e915fc-4bd8-402c-af97-3c1a8ecf9461.jpg?imageView2/2/w/500/q/70/format/avif',
    link: 'https://temu.to/k/eh77ffjs33u',
  },
  {
    title: 'Cuadro Eclipse Lunar',
    price: '24,24',
    sales: '5 Ventas',
    imageUrl: 'https://img.kwcdn.com/product/fancy/d4a96c45-99de-43f1-ba69-6b6f237b3dfe.jpg?imageView2/2/w/500/q/70/format/avif',
    link: 'https://temu.to/k/e06px37hqn0',
  },
  {
    title: 'Reloj Pared LED 41cm',
    price: '25,82',
    sales: '2.7K+ Ventas',
    imageUrl: 'https://img.kwcdn.com/product/fancy/153ef7ac-511e-4ffa-b65e-02d91c54af52.jpg?imageView2/2/w/500/q/70/format/avif',
    link: 'https://temu.to/k/exks3uwt2ws',
  },
  {
    title: 'Reloj Digital Pared',
    price: '13,73',
    sales: '17K+ Ventas',
    imageUrl: 'https://img.kwcdn.com/product/open/496d6634dfab47e79cbb985f7afaa345-goods.jpeg?imageView2/2/w/500/q/70/format/avif',
    link: 'https://temu.to/k/e0nfpvinfih',
  },
  {
    title: 'Stickers Fases Lunares',
    price: '1,45',
    sales: '529 Ventas',
    imageUrl: 'https://img.kwcdn.com/product/open/6195e7ae81ab4b08ada1027318bd705f-goods.jpeg?imageView2/2/w/500/q/70/format/avif',
    link: 'https://temu.to/k/eym1imoihbm',
  },
  {
    title: 'Mapa Celestial Enmarcado',
    price: '10,75',
    sales: '11 Ventas',
    imageUrl: 'https://img.kwcdn.com/product/fancy/41898bcd-fe89-468d-82fc-c0e31f2cf2a3.jpg?imageView2/2/w/500/q/70/format/avif',
    link: 'https://temu.to/k/ejj39vj06ao',
  },
];

interface MoonCatalogModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MoonCatalogModal: React.FC<MoonCatalogModalProps> = ({ isOpen, onClose }) => {
  const [selectedProduct, setSelectedProduct] = useState<CatalogProduct | null>(null);
  const [autoCloseProgress, setAutoCloseProgress] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Dragging & Auto-scroll State
  const isPausedRef = useRef(false);
  const isDownRef = useRef(false);
  const isDraggingRef = useRef(false);
  const startXRef = useRef(0);
  const scrollLeftRef = useRef(0);
  const scrollDirectionRef = useRef(1);
  const interactionTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // 5-second Auto-close countdown with YouTube-style bar
  useEffect(() => {
    if (!isOpen) {
      setAutoCloseProgress(0);
      return;
    }

    const duration = 5000; // 5 seconds
    let startTime = Date.now();
    let animId: number;

    const tick = () => {
      // If user opened a product modal, keep progress paused
      if (selectedProduct) {
        startTime = Date.now() - (autoCloseProgress / 100) * duration;
        animId = requestAnimationFrame(tick);
        return;
      }

      const elapsed = Date.now() - startTime;
      const progress = Math.min(100, (elapsed / duration) * 100);
      setAutoCloseProgress(progress);

      if (elapsed >= duration) {
        onClose();
      } else {
        animId = requestAnimationFrame(tick);
      }
    };

    animId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [isOpen, selectedProduct, onClose]);

  const handleInteraction = () => {
    isPausedRef.current = true;
    if (interactionTimeoutRef.current) clearTimeout(interactionTimeoutRef.current);
    interactionTimeoutRef.current = setTimeout(() => {
      if (!selectedProduct) {
        isPausedRef.current = false;
      }
    }, 2500);
  };

  const handleNextSlide = () => {
    handleInteraction();
    if (trackRef.current) {
      trackRef.current.scrollBy({ left: 220, behavior: 'smooth' });
    }
  };

  const handlePrevSlide = () => {
    handleInteraction();
    if (trackRef.current) {
      trackRef.current.scrollBy({ left: -220, behavior: 'smooth' });
    }
  };

  // Auto-scroll loop
  useEffect(() => {
    if (!isOpen) return;

    let animationFrameId: number;
    const autoScrollSpeed = 0.6;

    const scrollLoop = () => {
      if (trackRef.current && !isPausedRef.current && !isDownRef.current && !selectedProduct) {
        const track = trackRef.current;
        if (track.scrollLeft >= track.scrollWidth - track.clientWidth - 1) {
          scrollDirectionRef.current = -1;
        } else if (track.scrollLeft <= 0) {
          scrollDirectionRef.current = 1;
        }
        track.scrollLeft += autoScrollSpeed * scrollDirectionRef.current;
      }
      animationFrameId = requestAnimationFrame(scrollLoop);
    };

    animationFrameId = requestAnimationFrame(scrollLoop);

    return () => {
      cancelAnimationFrame(animationFrameId);
      if (interactionTimeoutRef.current) clearTimeout(interactionTimeoutRef.current);
    };
  }, [isOpen, selectedProduct]);

  // Starfield Canvas Animation
  useEffect(() => {
    if (!isOpen) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let width = (canvas.width = canvas.parentElement?.clientWidth || window.innerWidth);
    let height = (canvas.height = canvas.parentElement?.clientHeight || window.innerHeight);

    const stars: Array<{
      x: number;
      y: number;
      radius: number;
      vx: number;
      vy: number;
      alpha: number;
      alphaDir: number;
      alphaSpeed: number;
    }> = [];

    const numStars = Math.min(Math.floor((width * height) / 7000), 120);
    for (let i = 0; i < numStars; i++) {
      stars.push({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 1.3 + 0.1,
        vx: (Math.random() - 0.5) * 0.15,
        vy: (Math.random() - 0.5) * 0.15,
        alpha: Math.random(),
        alphaDir: Math.random() > 0.5 ? 1 : -1,
        alphaSpeed: Math.random() * 0.006 + 0.002,
      });
    }

    const renderStars = () => {
      if (!ctx || !canvas) return;
      // Transparent background so the page behind is clearly visible
      ctx.clearRect(0, 0, width, height);

      stars.forEach((star) => {
        star.x += star.vx;
        star.y += star.vy;

        if (star.x < 0) star.x = width;
        if (star.x > width) star.x = 0;
        if (star.y < 0) star.y = height;
        if (star.y > height) star.y = 0;

        star.alpha += star.alphaSpeed * star.alphaDir;
        if (star.alpha <= 0.1) {
          star.alpha = 0.1;
          star.alphaDir = 1;
        }
        if (star.alpha >= 1) {
          star.alpha = 1;
          star.alphaDir = -1;
        }

        ctx.beginPath();
        ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${star.alpha * 0.85})`;
        ctx.fill();

        if (star.radius > 0.8) {
          ctx.beginPath();
          ctx.arc(star.x, star.y, star.radius * 2.2, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 255, 255, ${star.alpha * 0.25})`;
          ctx.fill();
        }
      });

      animId = requestAnimationFrame(renderStars);
    };

    animId = requestAnimationFrame(renderStars);

    const handleResize = () => {
      if (!canvas || !canvas.parentElement) return;
      width = canvas.width = canvas.parentElement.clientWidth || window.innerWidth;
      height = canvas.height = canvas.parentElement.clientHeight || window.innerHeight;
    };

    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 md:p-6 bg-black/45 backdrop-blur-md transition-all duration-300 animate-fade-in"
      onClick={onClose}
    >
      {/* Main Popup Modal Container (Reduced Width, Translucent Glassmorphism, Slow Animated Glowing Border) */}
      <div
        className="modal-glow-border relative w-full max-w-[620px] rounded-3xl overflow-hidden border border-white/20 bg-[#08080d]/75 backdrop-blur-2xl shadow-[0_0_60px_rgba(0,0,0,0.85)] flex flex-col max-h-[92vh] sm:max-h-[88vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Starfield Canvas Background inside the modal - Transparent layer */}
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none opacity-80 z-0" />

        {/* Ambient Top Glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-24 bg-[#ff0033]/15 blur-3xl pointer-events-none z-0" />

        {/* Close Button Top Right */}
        <button
          onClick={onClose}
          aria-label="Cerrar ventana"
          className="absolute top-3.5 right-3.5 z-30 p-2 rounded-full bg-black/40 hover:bg-white/20 text-white/80 hover:text-white border border-white/15 transition-all cursor-pointer shadow-lg active:scale-95 flex items-center justify-center backdrop-blur-md"
        >
          <X className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>

        {/* Header Section */}
        <div className="relative z-10 px-5 sm:px-7 pt-5 sm:pt-6 pb-3.5 border-b border-white/10 flex flex-wrap justify-between items-end gap-2 shrink-0 bg-white/[0.02]">
          <div>
            <div className="text-[9px] sm:text-[10px] tracking-[0.3em] uppercase text-[#a0a0a0] mb-1 font-mono flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse shadow-[0_0_8px_#22c55e]"></span>
              <span>Telemetry Data Live</span>
              <span className="text-[#ff0033] font-bold">• LUNACAL</span>
            </div>
            <h2 className="text-lg sm:text-2xl font-light tracking-tight text-white flex items-center gap-2">
              <span>MoonCalendar Catalog</span>
              <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-[#ff0033]" />
            </h2>
            <p className="text-[11px] sm:text-xs text-[#a0a0a0] font-light mt-0.5 max-w-sm">
              Accesorios, lámparas estelares, esferas de levitación y equipamiento lunar.
            </p>
          </div>

          {/* Navigation Controls */}
          <div className="flex items-center gap-1.5">
            <button
              onClick={handlePrevSlide}
              aria-label="Anterior elemento"
              className="p-2 rounded-xl bg-white/5 border border-white/10 hover:bg-white/15 text-white transition-all cursor-pointer active:scale-95"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={handleNextSlide}
              aria-label="Siguiente elemento"
              className="p-2 rounded-xl bg-white/5 border border-white/10 hover:bg-white/15 text-white transition-all cursor-pointer active:scale-95"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Drag & Auto-scroll Slider Body */}
        <div className="relative z-10 p-4 sm:p-6 overflow-y-auto flex-1">
          <div
            ref={trackRef}
            onMouseDown={(e) => {
              isDownRef.current = true;
              isDraggingRef.current = false;
              handleInteraction();
              if (trackRef.current) {
                startXRef.current = e.pageX - trackRef.current.offsetLeft;
                scrollLeftRef.current = trackRef.current.scrollLeft;
                trackRef.current.style.cursor = 'grabbing';
              }
            }}
            onMouseLeave={() => {
              isDownRef.current = false;
              if (trackRef.current) trackRef.current.style.cursor = 'grab';
            }}
            onMouseUp={() => {
              isDownRef.current = false;
              if (trackRef.current) trackRef.current.style.cursor = 'grab';
              handleInteraction();
              setTimeout(() => {
                isDraggingRef.current = false;
              }, 60);
            }}
            onMouseMove={(e) => {
              if (!isDownRef.current || !trackRef.current) return;
              isDraggingRef.current = true;
              e.preventDefault();
              const x = e.pageX - trackRef.current.offsetLeft;
              const walk = (x - startXRef.current) * 1.5;
              trackRef.current.scrollLeft = scrollLeftRef.current - walk;
            }}
            onTouchStart={handleInteraction}
            className="flex gap-3 pb-2 overflow-x-auto select-none cursor-grab active:cursor-grabbing hide-scrollbar snap-x sm:snap-none"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {CATALOG_PRODUCTS.map((p, idx) => (
              <div
                key={idx}
                onClick={(e) => {
                  if (isDraggingRef.current) {
                    e.preventDefault();
                    e.stopPropagation();
                    isDraggingRef.current = false;
                    return;
                  }
                  setSelectedProduct(p);
                  isPausedRef.current = true;
                }}
                className="flex-shrink-0 w-[145px] sm:w-[165px] p-3 rounded-2xl cursor-pointer transition-all duration-200 bg-white/[0.04] hover:bg-white/[0.09] border border-white/10 hover:border-white/30 hover:shadow-[0_0_20px_rgba(255,255,255,0.08)] group snap-start backdrop-blur-md"
              >
                <div className="h-28 sm:h-32 overflow-hidden rounded-xl mb-2.5 bg-black/50 pointer-events-none relative">
                  <img
                    src={p.imageUrl}
                    alt={p.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    loading="lazy"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src =
                        'https://placehold.co/400x300/111/fff?text=Art%C3%ADculo';
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-60 group-hover:opacity-20 transition-opacity" />
                </div>

                <h4 className="text-[11px] sm:text-xs font-medium leading-snug mb-1 h-7 overflow-hidden text-gray-200 group-hover:text-white pointer-events-none line-clamp-2">
                  {p.title}
                </h4>

                <div className="flex justify-between items-center mt-1.5 border-t border-white/10 pt-1.5 pointer-events-none">
                  <p className="font-mono text-[9px] text-[#a0a0a0] uppercase tracking-widest flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-400 inline-block"></span>
                    {p.sales}
                  </p>
                  <p className="font-mono text-xs sm:text-sm font-bold text-white group-hover:text-[#ff0033] transition-colors">
                    {p.price}€
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer info bar */}
        <div className="relative z-10 px-5 sm:px-7 py-3 bg-black/40 border-t border-white/10 flex items-center justify-between text-xs text-[#a0a0a0] backdrop-blur-md">
          <div className="flex items-center gap-2">
            <span className="font-mono text-[9px] sm:text-[10px] tracking-wider uppercase">
              Catálogo • {CATALOG_PRODUCTS.length} artículos live
            </span>
            <span className="font-mono text-[9px] text-[#ff0033]/90 bg-[#ff0033]/10 px-1.5 py-0.5 rounded border border-[#ff0033]/20">
              {Math.max(1, Math.ceil((5000 * (1 - autoCloseProgress / 100)) / 1000))}s
            </span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-white/10 hover:bg-[#ff0033]/20 hover:border-[#ff0033]/40 border border-transparent text-white text-[10px] sm:text-[11px] font-medium tracking-wider uppercase transition-all duration-200 cursor-pointer flex items-center gap-1.5"
          >
            <span>Cerrar</span>
          </button>
        </div>

        {/* YouTube-style Neon Red Auto-close Progress Bar */}
        <div className="relative w-full h-[3px] bg-white/10 overflow-hidden z-20">
          <div
            className="h-full bg-[#ff0033] shadow-[0_0_8px_#ff0033,0_0_16px_#ff0033,0_0_24px_#ff0033] transition-none"
            style={{ width: `${autoCloseProgress}%` }}
          />
        </div>
      </div>

      {/* Nested Modal for Selected Product Details */}
      {selectedProduct && (
        <div
          className="fixed inset-0 z-60 flex items-center justify-center p-3 bg-black/50 backdrop-blur-md animate-fade-in"
          onClick={(e) => {
            e.stopPropagation();
            setSelectedProduct(null);
            handleInteraction();
          }}
        >
          <div
            className="modal-glow-border relative w-full max-w-[340px] rounded-2xl overflow-hidden border border-white/20 bg-[#0a0a10]/85 backdrop-blur-2xl shadow-[0_0_60px_rgba(0,0,0,0.9)] transition-all"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => {
                setSelectedProduct(null);
                handleInteraction();
              }}
              aria-label="Cerrar detalle"
              className="absolute top-3 right-3 z-20 p-1.5 rounded-full bg-black/60 backdrop-blur-md hover:bg-white/20 text-white transition border border-white/20 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="relative w-full h-48 sm:h-56 bg-black/50">
              <img
                src={selectedProduct.imageUrl}
                alt={selectedProduct.title}
                className="w-full h-full object-cover opacity-90"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src =
                    'https://placehold.co/400x300/111/fff?text=Art%C3%ADculo';
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a10] via-transparent to-transparent"></div>
            </div>

            <div className="p-5 bg-[#0a0a10]/90">
              <h3 className="text-base font-semibold mb-1.5 leading-snug text-white">
                {selectedProduct.title}
              </h3>

              <p className="font-mono text-[10px] uppercase tracking-widest text-green-400 mb-4 flex items-center gap-1.5">
                <Activity className="w-3 h-3 animate-pulse" />
                <span>{selectedProduct.sales}</span>
              </p>

              <div className="flex items-center justify-between pt-4 border-t border-white/10">
                <div>
                  <span className="text-[10px] font-mono text-[#a0a0a0] block uppercase tracking-wider">
                    Precio Estimado
                  </span>
                  <span className="text-xl font-mono font-bold text-white">{selectedProduct.price}€</span>
                </div>

                <a
                  href={selectedProduct.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-2.5 bg-white hover:bg-[#ff0033] text-black hover:text-white font-bold rounded-xl transition-all shadow-lg active:scale-95 text-xs flex items-center gap-1.5 cursor-pointer font-mono tracking-wider uppercase"
                >
                  <span>ACCESS</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
