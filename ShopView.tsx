import React, { useState, useEffect, useRef, useMemo } from 'react';

const products = [
    { id: 1, title: 'Luz Proyector Atmósfera RGB', price: '0,72', sales: '2.1K+ Ventas', category: 'Iluminación', imageUrl: 'https://img.kwcdn.com/product/fancy/ddd14bf8-e180-4ac9-9c30-1f7f47ec316a.jpg?imageView2/2/w/500/q/70/format/avif', link: 'https://temu.to/k/epkvxgkw7pj', description: 'Proyector de luz ambiental RGB con efectos estelares inmersivos para transformar cualquier estancia nocturna.' },
    { id: 2, title: 'Prisma Vidrio Reflexión', price: '2,59', sales: '4.6K+ Ventas', category: 'Óptica', imageUrl: 'https://img.kwcdn.com/product/open/5c44c9f3d2d849aba980cf5fa734a74f-goods.jpeg?imageView2/2/w/500/q/70/format/avif', link: 'https://temu.to/k/eoyh6cw2mez', description: 'Prisma óptico de alta pureza para descomposición de luz y creación de arcoíris cinemáticos.' },
    { id: 3, title: 'Cristal Forma Gafas Moda', price: '1,48', sales: '48K+ Ventas', category: 'Accesorios', imageUrl: 'https://img.kwcdn.com/product/fancy/521f05c6-7988-4573-b011-d1ffb552b0b0.jpg?imageView2/2/w/500/q/70/format/avif', link: 'https://temu.to/k/ebxiybyg5kk', description: 'Gafas de diseño vanguardista con cristales facetados de corte futurista.' },
    { id: 4, title: 'Letreros Metal Vintage UFO', price: '22,86', sales: '655 Ventas', category: 'Decoración', imageUrl: 'https://img.kwcdn.com/product/fancy/e3c6482c-bbfc-4669-ba75-1c462ce85ce3.jpg?imageView2/2/w/500/q/70/format/avif', link: 'https://temu.to/k/e9ym9pu3ico', description: 'Placa metálica decorativa con temática OVNI retro y acabado envejecido a mano.' },
    { id: 5, title: 'Arte Abducción Vaca', price: '8,71', sales: '954 Ventas', category: 'Arte', imageUrl: 'https://img.kwcdn.com/product/open/f3b1e8908e374f85936fbb8f804c2b79-goods.jpeg?imageView2/2/w/500/q/70/format/avif', link: 'https://temu.to/k/ewjy4v7oect', description: 'Lienzo humorístico y surrealista inspirado en clásicos encuentros del tercer tipo.' },
    { id: 6, title: 'Gafas Vintage Square', price: '4,62', sales: '524 Ventas', category: 'Accesorios', imageUrl: 'https://img.kwcdn.com/product/fancy/1265212c-25bb-4173-89e8-9ee310403d23.jpg?imageView2/2/w/500/q/70/format/avif', link: 'https://temu.to/k/e378yzf0slf', description: 'Montura cuadrada de estilo minimalista clásico con protección solar UV400.' },
    { id: 7, title: 'Estatua Astronauta Resina', price: '18,18', sales: '322 Ventas', category: 'Esculturas', imageUrl: 'https://img.kwcdn.com/product/fancy/8f51f62f-266d-4808-b7aa-775d650de503.jpg?imageView2/2/w/500/q/70/format/avif', link: 'https://temu.to/k/e20sz7626rs', description: 'Figura esculpida en resina de alta densidad con detalles metálicos espaciales.' },
    { id: 8, title: 'Luz Nocturna Astronauta', price: '5,00', sales: '494 Ventas', category: 'Iluminación', imageUrl: 'https://img.kwcdn.com/product/fancy/e25b2cd4-1a04-44ce-b158-4e53f9f94aaa.jpg?imageView2/2/w/500/q/70/format/avif', link: 'https://temu.to/k/e0hgg5cbzre', description: 'Lámpara de noche LED con diseño de explorador lunar y brillo regulable.' },
    { id: 9, title: 'Letrero Neón Luna', price: '26,15', sales: 'Disponible', category: 'Iluminación', imageUrl: 'https://img.kwcdn.com/product/open/2024-03-28/1711608026942-9fd7dceedef94a1b87f14a3419307ee4-goods.jpeg?imageView2/2/w/500/q/70/format/avif', link: 'https://temu.to/k/efgooufvvbw', description: 'Tira de luz neón LED flexible emulando las fases y el brillo sutil de la luna llena.' },
    { id: 10, title: 'Reloj Bola Magnético', price: '6,54', sales: '5K+ Ventas', category: 'Tecnología', imageUrl: 'https://img.kwcdn.com/product/fancy/2a597e83-4df0-4d55-8056-566d9882eb5b.jpg?imageView2/2/w/500/q/70/format/avif', link: 'https://temu.to/k/ezmged7v1b6', description: 'Reloj de escritorio con esferas magnéticas flotantes impulsadas por gravedad cero visual.' },
    { id: 11, title: 'Bloques Sistema Solar', price: '11,72', sales: '136 Ventas', category: 'Modelismo', imageUrl: 'https://img.kwcdn.com/product/fancy/25e915fc-4bd8-402c-af97-3c1a8ecf9461.jpg?imageView2/2/w/500/q/70/format/avif', link: 'https://temu.to/k/eh77ffjs33u', description: 'Set de construcción orbital para ensamblar los planetas del sistema solar.' },
    { id: 12, title: 'Cuadro Eclipse Lunar', price: '24,24', sales: '5 Ventas', category: 'Arte', imageUrl: 'https://img.kwcdn.com/product/fancy/d4a96c45-99de-43f1-ba69-6b6f237b3dfe.jpg?imageView2/2/w/500/q/70/format/avif', link: 'https://temu.to/k/e06px37hqn0', description: 'Impresión fotográfica de alta resolución capturando la corona de un eclipse total.' },
    { id: 13, title: 'Reloj Pared LED 41cm', price: '25,82', sales: '2.7K+ Ventas', category: 'Tecnología', imageUrl: 'https://img.kwcdn.com/product/fancy/153ef7ac-511e-4ffa-b65e-02d91c54af52.jpg?imageView2/2/w/500/q/70/format/avif', link: 'https://temu.to/k/exks3uwt2ws', description: 'Reloj digital LED de gran formato con ajuste automático de luminosidad ambiental.' },
    { id: 14, title: 'Reloj Digital Pared', price: '13,73', sales: '17K+ Ventas', category: 'Tecnología', imageUrl: 'https://img.kwcdn.com/product/open/496d6634dfab47e79cbb985f7afaa345-goods.jpeg?imageView2/2/w/500/q/70/format/avif', link: 'https://temu.to/k/e0nfpvinfih', description: 'Diseño minimalista ultraplano para instalaciones modernas de pared.' },
    { id: 15, title: 'Stickers Fases Lunares', price: '1,45', sales: '529 Ventas', category: 'Decoración', imageUrl: 'https://img.kwcdn.com/product/open/6195e7ae81ab4b08ada1027318bd705f-goods.jpeg?imageView2/2/w/500/q/70/format/avif', link: 'https://temu.to/k/eym1imoihbm', description: 'Pegatinas fluorescentes de pared con el ciclo completo de las fases lunares.' },
    { id: 16, title: 'Mapa Celestial Enmarcado', price: '10,75', sales: '11 Ventas', category: 'Arte', imageUrl: 'https://img.kwcdn.com/product/fancy/41898bcd-fe89-468d-82fc-c0e31f2cf2a3.jpg?imageView2/2/w/500/q/70/format/avif', link: 'https://temu.to/k/ejj39vj06ao', description: 'Carta estelar detallada con constelaciones boreales y australes.' }
];

const StardustStyles = () => (
    <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Geist:wght@300;400;500;600;700&display=swap');
        
        body {
            font-family: 'Geist', sans-serif;
            background-color: #050505;
            color: #ffffff;
            margin: 0;
            overflow-x: hidden;
            -webkit-tap-highlight-color: transparent;
            touch-action: manipulation;
        }

        .stardust-bg {
            background-color: #050505;
            background-image: 
                radial-gradient(rgba(255, 255, 255, 0.8) 1px, transparent 0),
                radial-gradient(rgba(255, 255, 255, 0.4) 1.5px, transparent 0),
                radial-gradient(rgba(255, 255, 255, 0.2) 2px, transparent 0);
            background-size: 120px 120px, 180px 180px, 90px 90px;
            background-position: 0 0, 40px 60px, 20px 30px;
        }

        ::-webkit-scrollbar {
            width: 4px;
            height: 4px;
        }
        ::-webkit-scrollbar-track {
            background: #050505;
        }
        ::-webkit-scrollbar-thumb {
            background: #333333;
            border-radius: 2px;
        }

        @keyframes fadeInScale {
            from { opacity: 0; transform: scale(0.96); }
            to { opacity: 1; transform: scale(1); }
        }

        .animate-fade-in {
            animation: fadeInScale 0.25s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
    `}</style>
);

function CarouselItem({ product, itemRef, onSelect }: { product: any; itemRef: any; onSelect: () => void; [key: string]: any }) {
    return (
        <div
            ref={itemRef}
            className="absolute top-0 h-full p-2 lg:p-4 origin-bottom select-none transition-transform duration-75 cursor-pointer active:scale-[0.98]"
            style={{ willChange: 'transform', transformOrigin: 'bottom' }}
            onClick={onSelect}
        >
            <div className="block w-full h-full rounded-2xl overflow-hidden relative bg-[#111111] border border-white/5 shadow-2xl group">
                <img
                    src={product.imageUrl}
                    className="w-full h-full object-cover pointer-events-none opacity-90 group-hover:opacity-100 transition-opacity duration-500"
                    alt={product.title}
                    draggable="false"
                    loading="lazy"
                />
                
                <div className="absolute inset-0 bg-gradient-to-t from-[#050505]/95 via-[#050505]/40 to-transparent flex flex-col justify-end p-4 md:p-8">
                    <div className="flex items-center justify-between mb-1">
                        <span className="text-[#a0a0a0] text-xs font-medium uppercase tracking-widest">{product.sales}</span>
                        <span className="text-xs px-2 py-0.5 bg-white/10 rounded-full text-white/80">{product.category}</span>
                    </div>
                    <h3 className="text-white text-lg md:text-2xl font-bold tracking-tight line-clamp-1">{product.title}</h3>
                    <div className="flex items-center justify-between mt-3">
                        <span className="text-white font-bold tracking-wide">€{product.price}</span>
                        <span className="w-2 h-2 rounded-full bg-[#ff0033] animate-pulse"></span>
                    </div>
                </div>
            </div>
        </div>
    );
}

function InfiniteCarousel({ data, activeIndex, setActiveIndex, onSelectProduct, autoPlaySpeed = 70, maxRotation = 5 }: any) {
    const [screenW, setScreenW] = useState(typeof window !== 'undefined' ? window.innerWidth : 1000);
    
    useEffect(() => {
        if (typeof window === 'undefined') return;
        const handleResize = () => setScreenW(window.innerWidth);
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const itemWidthRatio = screenW >= 1024 ? 0.32 : (screenW >= 768 ? 0.48 : 0.78);
    const itemW = screenW * itemWidthRatio;
    const containerW = data.length * itemW;
    const shift = (containerW - screenW) / 2;

    const scrollRef = useRef(0);
    const speedRef = useRef(autoPlaySpeed);
    const isDragging = useRef(false);
    const lastX = useRef(0);
    const lastTime = useRef(performance.now());
    const reqRef = useRef<number | null>(null);
    const itemRefs = useRef<any[]>([]);

    const safeMod = (n: number, m: number) => ((n % m) + m) % m;

    useEffect(() => {
        let activeIdx = activeIndex;

        const updateLoop = (time: number) => {
            const dt = (time - lastTime.current) / 1000;
            lastTime.current = time;

            if (!isDragging.current) {
                scrollRef.current += speedRef.current * dt;
            }

            let minDist = Infinity;
            let closestIndex = activeIdx;
            const centerPos = (screenW - itemW) / 2;

            itemRefs.current.forEach((el, i) => {
                if (!el) return;
                const basePos = itemW * i;
                const pos = safeMod(basePos - scrollRef.current + shift, containerW) - shift;

                const dist = Math.abs(pos - centerPos);
                if (dist < minDist) {
                    minDist = dist;
                    closestIndex = i;
                }

                let progress = (pos - centerPos) / centerPos; 
                let rotate = progress * maxRotation;
                rotate = Math.max(-maxRotation, Math.min(maxRotation, rotate));

                let translateY = Math.abs(progress) * 14; 
                translateY = Math.min(14, Math.max(0, translateY));

                el.style.transform = `translateX(${pos}px) rotateZ(${rotate}deg) translateY(${translateY}px)`;
                el.style.width = `${itemW}px`;
                el.style.zIndex = Math.round(100 - Math.abs(progress) * 10);
            });

            if (closestIndex !== activeIdx) {
                activeIdx = closestIndex;
                setActiveIndex(closestIndex);
            }

            reqRef.current = requestAnimationFrame(updateLoop);
        };

        reqRef.current = requestAnimationFrame(updateLoop);
        return () => {
            if (reqRef.current) cancelAnimationFrame(reqRef.current);
        };
    }, [screenW, itemW, containerW, shift, maxRotation, setActiveIndex, activeIndex]);

    const handlePointerDown = (e: React.PointerEvent) => {
        isDragging.current = true;
        speedRef.current = 0;
        lastX.current = e.clientX;
        try {
            (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        } catch (err) {}
    };

    const handlePointerMove = (e: React.PointerEvent) => {
        if (!isDragging.current) return;
        const deltaX = e.clientX - lastX.current;
        scrollRef.current -= deltaX * 1.5;
        lastX.current = e.clientX;
    };

    const handlePointerUp = (e: React.PointerEvent) => {
        if (!isDragging.current) return;
        isDragging.current = false;
        speedRef.current = autoPlaySpeed;
        try {
            (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
        } catch (err) {}
    };

    return (
        <div
            className="relative w-full h-[45vh] md:h-[58vh] overflow-hidden cursor-grab active:cursor-grabbing touch-pan-y my-auto"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
        >
            {data.map((product: any, i: number) => (
                <CarouselItem
                    key={product.id}
                    product={product}
                    itemRef={(el: any) => (itemRefs.current[i] = el)}
                    onSelect={() => onSelectProduct(product)}
                />
            ))}
        </div>
    );
}

export function ShopView() {
    const [currentView, setCurrentView] = useState('discover'); // 'discover' | 'catalog' | 'library' | 'settings' | 'product-detail'
    const [activeIndex, setActiveIndex] = useState(0);
    const [selectedProduct, setSelectedProduct] = useState<any>(null);
    const [wishlist, setWishlist] = useState<number[]>([1, 4, 7]);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('Todos');
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const [settings, setSettings] = useState({ stardustDensity: 'Alta', soundEffects: true, autoPlaySpeed: 70 });

    useEffect(() => {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = 'https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css';
        document.head.appendChild(link);
        return () => {
            if (document.head.contains(link)) {
                document.head.removeChild(link);
            }
        };
    }, []);

    const toggleWishlist = (id: number) => {
        setWishlist(prev => 
            prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
        );
    };

    const categories = ['Todos', 'Iluminación', 'Óptica', 'Accesorios', 'Decoración', 'Arte', 'Esculturas', 'Tecnología', 'Modelismo'];

    const filteredCatalog = useMemo(() => {
        return products.filter(p => {
            const matchesQuery = p.title.toLowerCase().includes(searchQuery.toLowerCase()) || p.category.toLowerCase().includes(searchQuery.toLowerCase());
            const matchesCategory = selectedCategory === 'Todos' || p.category === selectedCategory;
            return matchesQuery && matchesCategory;
        });
    }, [searchQuery, selectedCategory]);

    const activeProduct = products[activeIndex] || products[0];

    return (
        <div className="relative w-full h-screen min-h-screen stardust-bg flex flex-col md:flex-row overflow-hidden text-white select-none pb-20 md:pb-0">
            <StardustStyles />

            {/* Dynamic Background Image */}
            {currentView === 'discover' && products.map((product, idx) => (
                <div
                    key={product.id}
                    className={`absolute inset-0 transition-opacity duration-1000 ease-out pointer-events-none ${
                        idx === activeIndex ? 'opacity-25 md:opacity-30 scale-105' : 'opacity-0 scale-100'
                    }`}
                    style={{
                        backgroundImage: `url(${product.imageUrl})`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                    }}
                />
            ))}

            <div className="absolute inset-0 bg-[#050505]/85 z-0" />
            <div className="absolute inset-0 backdrop-blur-[48px] z-0" />

            {/* Desktop Sidebar Navigation */}
            <aside className="relative z-30 hidden md:flex w-20 border-r border-white/10 flex-col items-center justify-between py-8 bg-[#050505]/80 backdrop-blur-md">
                <div className="flex flex-col items-center gap-6">
                    <button 
                        onClick={() => setCurrentView('discover')}
                        className="w-11 h-11 rounded-full bg-[#111111] border border-white/10 flex items-center justify-center text-white text-xs font-bold shadow-lg hover:border-[#ff0033] transition-colors"
                        title="Deep Space"
                    >
                        DS
                    </button>
                    <span className="text-[10px] font-mono tracking-widest text-[#a0a0a0] [writing-mode:vertical-lr] rotate-180">
                        01 / {currentView.toUpperCase()}
                    </span>
                </div>

                <nav className="flex flex-col items-center gap-4 text-[#a0a0a0]">
                    <button 
                        onClick={() => setCurrentView('discover')}
                        className={`w-11 h-11 rounded-xl flex items-center justify-center transition-colors group relative ${currentView === 'discover' ? 'bg-white/10 text-white' : 'hover:bg-white/10 hover:text-white'}`} 
                        title="Discover"
                    >
                        <i className={`bi bi-compass text-xl ${currentView === 'discover' ? 'text-[#ff0033]' : ''}`}></i>
                        <span className="absolute left-full ml-3 px-2 py-1 bg-[#111111] border border-white/10 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-40">
                            Discover
                        </span>
                    </button>

                    <button 
                        onClick={() => setCurrentView('catalog')}
                        className={`w-11 h-11 rounded-xl flex items-center justify-center transition-colors group relative ${currentView === 'catalog' ? 'bg-white/10 text-white' : 'hover:bg-white/10 hover:text-white'}`} 
                        title="Store Catalog"
                    >
                        <i className={`bi bi-grid-fill text-xl ${currentView === 'catalog' ? 'text-[#ff0033]' : ''}`}></i>
                        <span className="absolute left-full ml-3 px-2 py-1 bg-[#111111] border border-white/10 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-40">
                            Catálogo ({products.length})
                        </span>
                    </button>

                    <button 
                        onClick={() => setCurrentView('library')}
                        className={`w-11 h-11 rounded-xl flex items-center justify-center transition-colors group relative ${currentView === 'library' ? 'bg-white/10 text-white' : 'hover:bg-white/10 hover:text-white'}`} 
                        title="Library / Wishlist"
                    >
                        <i className={`bi bi-collection text-xl ${currentView === 'library' ? 'text-[#ff0033]' : ''}`}></i>
                        <span className="absolute left-full ml-3 px-2 py-1 bg-[#111111] border border-white/10 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-40">
                            Wishlist ({wishlist.length})
                        </span>
                    </button>

                    <button 
                        onClick={() => setCurrentView('settings')}
                        className={`w-11 h-11 rounded-xl flex items-center justify-center transition-colors group relative ${currentView === 'settings' ? 'bg-white/10 text-white' : 'hover:bg-white/10 hover:text-white'}`} 
                        title="Settings"
                    >
                        <i className={`bi bi-sliders text-xl ${currentView === 'settings' ? 'text-[#ff0033]' : ''}`}></i>
                        <span className="absolute left-full ml-3 px-2 py-1 bg-[#111111] border border-white/10 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-40">
                            Settings
                        </span>
                    </button>
                </nav>

                <div className="flex flex-col items-center gap-4 text-[#a0a0a0]">
                    <button 
                        onClick={() => setIsSearchOpen(true)}
                        className="w-11 h-11 rounded-xl flex items-center justify-center hover:bg-white/10 hover:text-white transition-colors group relative" 
                        title="Search"
                    >
                        <i className="bi bi-search text-lg"></i>
                        <span className="absolute left-full ml-3 px-2 py-1 bg-[#111111] border border-white/10 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-40">
                            Search
                        </span>
                    </button>
                </div>
            </aside>

            {/* Mobile In-Page Segment Tabs (Replaces fixed bottom bar to avoid collision with global dock) */}
            <div className="md:hidden sticky top-0 z-30 bg-[#050505]/95 backdrop-blur-md border-b border-white/10 px-3 py-2.5 flex items-center justify-between gap-1 shadow-md">
                <div className="flex items-center gap-1 overflow-x-auto no-scrollbar py-0.5">
                    <button 
                        onClick={() => setCurrentView('discover')}
                        className={`min-h-[38px] flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all active:scale-95 whitespace-nowrap cursor-pointer ${
                            currentView === 'discover' ? 'bg-[#ff0033] text-white font-bold shadow-sm' : 'bg-white/5 text-[#a0a0a0] hover:text-white'
                        }`}
                    >
                        <i className="bi bi-compass text-sm"></i>
                        <span>Inicio</span>
                    </button>

                    <button 
                        onClick={() => setCurrentView('catalog')}
                        className={`min-h-[38px] flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all active:scale-95 whitespace-nowrap cursor-pointer ${
                            currentView === 'catalog' ? 'bg-[#ff0033] text-white font-bold shadow-sm' : 'bg-white/5 text-[#a0a0a0] hover:text-white'
                        }`}
                    >
                        <i className="bi bi-grid-fill text-sm"></i>
                        <span>Tienda</span>
                    </button>

                    <button 
                        onClick={() => setCurrentView('library')}
                        className={`min-h-[38px] flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all active:scale-95 whitespace-nowrap cursor-pointer ${
                            currentView === 'library' ? 'bg-[#ff0033] text-white font-bold shadow-sm' : 'bg-white/5 text-[#a0a0a0] hover:text-white'
                        }`}
                    >
                        <i className="bi bi-collection text-sm"></i>
                        <span>Guardados</span>
                    </button>

                    <button 
                        onClick={() => setCurrentView('settings')}
                        className={`min-h-[38px] flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all active:scale-95 whitespace-nowrap cursor-pointer ${
                            currentView === 'settings' ? 'bg-[#ff0033] text-white font-bold shadow-sm' : 'bg-white/5 text-[#a0a0a0] hover:text-white'
                        }`}
                    >
                        <i className="bi bi-sliders text-sm"></i>
                        <span>Ajustes</span>
                    </button>
                </div>

                <button 
                    onClick={() => setIsSearchOpen(true)}
                    className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-lg bg-white/5 text-[#a0a0a0] hover:text-white hover:bg-white/10 transition-colors active:scale-95 shrink-0"
                    title="Buscar"
                >
                    <i className="bi bi-search text-sm"></i>
                </button>
            </div>

            <main className="relative z-10 flex-1 flex flex-col h-full max-w-[1600px] mx-auto px-3.5 sm:px-6 md:px-16 py-4 md:py-8 pb-28 md:pb-12 overflow-y-auto">
                
                {currentView === 'discover' && (
                    <>
                        <header className="flex items-center justify-between w-full">
                            <div className="flex items-center gap-3">
                                <span className="text-[10px] md:text-xs uppercase tracking-[0.25em] text-[#a0a0a0]">Editorial Edition</span>
                                <span className="w-1 h-1 rounded-full bg-[#ff0033]"></span>
                                <span className="text-[10px] md:text-xs font-mono text-[#a0a0a0]">SEC. 01</span>
                            </div>
                            
                            <div className="flex items-center gap-3 text-[#a0a0a0] text-xs md:text-sm">
                                <span className="hidden sm:flex items-center gap-1.5"><i className="bi bi-circle-fill text-[8px] text-emerald-500"></i> Server Active</span>
                                <span className="hidden sm:inline text-white/20">/</span>
                                <span className="font-mono text-white">{String(activeIndex + 1).padStart(2, '0')} — {String(products.length).padStart(2, '0')}</span>
                            </div>
                        </header>

                        <InfiniteCarousel
                            data={products}
                            activeIndex={activeIndex}
                            setActiveIndex={setActiveIndex}
                            onSelectProduct={(p: any) => {
                                setSelectedProduct(p);
                                setCurrentView('product-detail');
                            }}
                            autoPlaySpeed={settings.autoPlaySpeed}
                        />

                        <div className="w-full max-w-2xl mt-auto pt-4 pb-6 md:pb-4 flex flex-col items-start gap-3 md:gap-4">
                            <div className="flex items-center gap-3">
                                <span className="text-[10px] md:text-xs uppercase tracking-widest text-[#a0a0a0] font-mono px-3 py-1 bg-white/5 rounded-full border border-white/5">
                                    {activeProduct.category}
                                </span>
                                <span className="text-xs text-[#a0a0a0] font-mono">{activeProduct.sales}</span>
                            </div>

                            <h1 className="text-2xl sm:text-4xl md:text-6xl font-light text-white tracking-tight leading-tight">
                                {activeProduct.title}
                            </h1>
                            
                            <p className="text-sm md:text-lg text-[#a0a0a0] font-light max-w-lg leading-relaxed line-clamp-2">
                                {activeProduct.description}
                            </p>
                            
                            <div className="flex flex-wrap items-center gap-3 mt-1 w-full sm:w-auto">
                                <a 
                                    href={activeProduct.link}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex-1 sm:flex-initial px-6 py-3.5 bg-white text-[#050505] rounded-full font-semibold text-sm hover:bg-[#ff0033] hover:text-white transition-all duration-300 shadow-xl flex items-center justify-center gap-2 group active:scale-95 min-h-[48px]"
                                >
                                    <span>Adquirir por €{activeProduct.price}</span>
                                    <i className="bi bi-arrow-right group-hover:translate-x-1 transition-transform"></i>
                                </a>
                                
                                <button 
                                    onClick={() => {
                                        setSelectedProduct(activeProduct);
                                        setCurrentView('product-detail');
                                    }}
                                    className="px-5 py-3.5 bg-[#111111] border border-white/10 text-white rounded-full font-medium text-sm hover:bg-white/10 transition-all flex items-center justify-center gap-2 min-h-[48px] active:scale-95"
                                >
                                    <i className="bi bi-info-circle text-[#ff0033]"></i>
                                    <span>Detalles</span>
                                </button>

                                <button 
                                    onClick={() => toggleWishlist(activeProduct.id)}
                                    className={`p-3.5 rounded-full border transition-all min-w-[48px] min-h-[48px] flex items-center justify-center active:scale-95 ${
                                        wishlist.includes(activeProduct.id) 
                                            ? 'bg-[#ff0033] border-[#ff0033] text-white' 
                                            : 'bg-[#111111] border-white/10 text-[#a0a0a0] hover:text-white'
                                    }`}
                                    title="Guardar en favoritos"
                                >
                                    <i className={`bi bi-bookmark${wishlist.includes(activeProduct.id) ? '-fill' : ''} text-base`}></i>
                                </button>
                            </div>
                        </div>
                    </>
                )}

                {currentView === 'catalog' && (
                    <div className="flex flex-col h-full overflow-y-auto pr-0 md:pr-2 pb-16">
                        <header className="flex flex-col md:flex-row md:items-center justify-between w-full gap-3 mb-4">
                            <div>
                                <div className="flex items-center gap-2.5 mb-1">
                                    <span className="text-[11px] uppercase tracking-[0.2em] text-[#a0a0a0]">Catálogo Completo</span>
                                    <span className="w-1 h-1 rounded-full bg-[#ff0033]"></span>
                                    <span className="text-[11px] font-mono text-[#a0a0a0]">{filteredCatalog.length} Artículos</span>
                                </div>
                                <h1 className="text-xl md:text-3xl font-light text-white tracking-tight">Colección Estelar</h1>
                            </div>

                            <div className="flex items-center gap-3">
                                <div className="relative w-full md:w-60">
                                    <i className="bi bi-search absolute left-3.5 top-1/2 -translate-y-1/2 text-[#a0a0a0]"></i>
                                    <input 
                                        type="text" 
                                        placeholder="Buscar artefactos..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        className="w-full bg-[#111111] border border-white/10 rounded-full pl-10 pr-4 py-2.5 text-xs text-white placeholder-[#a0a0a0] focus:outline-none focus:border-[#ff0033] transition-colors"
                                    />
                                </div>
                            </div>
                        </header>

                        <div className="flex flex-wrap gap-1.5 sm:gap-2 mb-5">
                            {categories.map(cat => (
                                <button
                                    key={cat}
                                    onClick={() => setSelectedCategory(cat)}
                                    className={`px-3 py-1.5 rounded-full text-[11px] font-medium transition-all min-h-[36px] flex items-center active:scale-95 ${
                                        selectedCategory === cat 
                                            ? 'bg-white text-[#050505] font-semibold shadow-lg' 
                                            : 'bg-[#111111] border border-white/10 text-[#a0a0a0] hover:text-white hover:border-white/20'
                                    }`}
                                >
                                    {cat}
                                </button>
                            ))}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
                            {filteredCatalog.map(product => {
                                const isSaved = wishlist.includes(product.id);
                                return (
                                    <div 
                                        key={product.id}
                                        onClick={() => {
                                            setSelectedProduct(product);
                                            setCurrentView('product-detail');
                                        }}
                                        className="bg-[#111111] border border-white/5 rounded-2xl overflow-hidden group hover:border-white/20 transition-all duration-300 flex flex-col cursor-pointer active:scale-[0.98]"
                                    >
                                        <div className="relative aspect-square overflow-hidden bg-black/40">
                                            <img 
                                                src={product.imageUrl} 
                                                alt={product.title}
                                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 opacity-90 group-hover:opacity-100" 
                                                loading="lazy"
                                            />
                                            <button 
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    toggleWishlist(product.id);
                                                }}
                                                className={`absolute top-3 right-3 p-3 rounded-full backdrop-blur-md transition-all min-w-[44px] min-h-[44px] flex items-center justify-center active:scale-95 ${
                                                    isSaved ? 'bg-[#ff0033] text-white' : 'bg-black/60 text-white/80 hover:text-white'
                                                }`}
                                            >
                                                <i className={`bi bi-bookmark${isSaved ? '-fill' : ''} text-sm`}></i>
                                            </button>
                                            <span className="absolute bottom-3 left-3 text-[10px] font-mono px-2 py-1 bg-black/60 backdrop-blur-md rounded text-white/90">
                                                {product.sales}
                                            </span>
                                        </div>

                                        <div className="p-4 md:p-5 flex flex-col flex-1 justify-between">
                                            <div>
                                                <span className="text-[10px] uppercase font-mono tracking-widest text-[#a0a0a0]">{product.category}</span>
                                                <h3 className="text-white font-semibold text-base mt-1 line-clamp-1 group-hover:text-[#ff0033] transition-colors">{product.title}</h3>
                                            </div>
                                            <div className="flex items-center justify-between mt-4 pt-4 border-t border-white/5">
                                                <span className="text-white font-bold text-lg">€{product.price}</span>
                                                <span className="text-xs text-[#a0a0a0] flex items-center gap-1 group-hover:text-white transition-colors">
                                                    Explorar <i className="bi bi-arrow-right"></i>
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {currentView === 'library' && (
                    <div className="flex flex-col h-full overflow-y-auto pr-0 md:pr-2 pb-16">
                        <header className="flex items-center justify-between w-full mb-6">
                            <div>
                                <div className="flex items-center gap-3 mb-1.5">
                                    <span className="text-xs uppercase tracking-[0.25em] text-[#a0a0a0]">Archivo Personal</span>
                                    <span className="w-1 h-1 rounded-full bg-[#ff0033]"></span>
                                    <span className="text-xs font-mono text-[#a0a0a0]">{wishlist.length} Guardados</span>
                                </div>
                                <h1 className="text-2xl md:text-4xl font-light text-white tracking-tight">Mi Biblioteca Estelar</h1>
                            </div>
                        </header>

                        {wishlist.length === 0 ? (
                            <div className="flex flex-col items-center justify-center flex-1 py-20 text-center">
                                <i className="bi bi-bookmark-heart text-5xl text-[#a0a0a0] mb-4"></i>
                                <h2 className="text-xl font-medium text-white mb-2">Tu biblioteca está vacía</h2>
                                <p className="text-[#a0a0a0] text-sm max-w-sm mb-6">Explora el catálogo estelar y guarda los artefactos que despierten tu interés.</p>
                                <button 
                                    onClick={() => setCurrentView('catalog')}
                                    className="px-6 py-3.5 bg-white text-[#050505] rounded-full font-semibold text-sm hover:bg-[#ff0033] hover:text-white transition-colors min-h-[48px] active:scale-95"
                                >
                                    Ver Catálogo
                                </button>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
                                {products.filter(p => wishlist.includes(p.id)).map(product => (
                                    <div 
                                        key={product.id}
                                        onClick={() => {
                                            setSelectedProduct(product);
                                            setCurrentView('product-detail');
                                        }}
                                        className="bg-[#111111] border border-white/5 rounded-2xl overflow-hidden group hover:border-white/20 transition-all duration-300 flex flex-col cursor-pointer active:scale-[0.98]"
                                    >
                                        <div className="relative aspect-square overflow-hidden bg-black/40">
                                            <img 
                                                src={product.imageUrl} 
                                                alt={product.title}
                                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 opacity-90" 
                                                loading="lazy"
                                            />
                                            <button 
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    toggleWishlist(product.id);
                                                }}
                                                className="absolute top-3 right-3 p-3 rounded-full bg-[#ff0033] text-white backdrop-blur-md transition-all min-w-[44px] min-h-[44px] flex items-center justify-center active:scale-95"
                                                title="Eliminar de biblioteca"
                                            >
                                                <i className="bi bi-bookmark-fill text-sm"></i>
                                            </button>
                                        </div>
                                        <div className="p-4 md:p-5 flex flex-col flex-1 justify-between">
                                            <div>
                                                <span className="text-[10px] uppercase font-mono tracking-widest text-[#a0a0a0]">{product.category}</span>
                                                <h3 className="text-white font-semibold text-base mt-1 line-clamp-1">{product.title}</h3>
                                            </div>
                                            <div className="flex items-center justify-between mt-4 pt-4 border-t border-white/5">
                                                <span className="text-white font-bold text-lg">€{product.price}</span>
                                                <a 
                                                    href={product.link}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    onClick={(e) => e.stopPropagation()}
                                                    className="px-4 py-2 bg-white/10 hover:bg-[#ff0033] text-white text-xs rounded-full transition-colors flex items-center gap-1.5 min-h-[44px] active:scale-95"
                                                >
                                                    <span>Comprar</span>
                                                    <i className="bi bi-box-arrow-up-right text-[10px]"></i>
                                                </a>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {currentView === 'product-detail' && selectedProduct && (
                    <div className="flex flex-col h-full overflow-y-auto pr-0 md:pr-2 pb-16">
                        <button 
                            onClick={() => setCurrentView('discover')}
                            className="flex items-center gap-2 text-[#a0a0a0] hover:text-white transition-colors mb-6 w-fit text-sm min-h-[44px] active:scale-95"
                        >
                            <i className="bi bi-arrow-left text-lg"></i>
                            <span>Volver al inicio</span>
                        </button>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 md:gap-12 items-start max-w-5xl">
                            <div className="aspect-square rounded-3xl overflow-hidden bg-[#111111] border border-white/10 relative shadow-2xl">
                                <img 
                                    src={selectedProduct.imageUrl} 
                                    alt={selectedProduct.title}
                                    className="w-full h-full object-cover" 
                                />
                                <div className="absolute top-4 left-4">
                                    <span className="px-3 py-1.5 bg-black/60 backdrop-blur-md rounded-full text-xs font-mono uppercase tracking-widest text-white border border-white/10">
                                        {selectedProduct.category}
                                    </span>
                                </div>
                            </div>

                            <div className="flex flex-col gap-5">
                                <div>
                                    <span className="text-xs text-[#a0a0a0] font-mono tracking-wider">{selectedProduct.sales} registrados</span>
                                    <h1 className="text-2xl sm:text-3xl md:text-5xl font-light text-white tracking-tight mt-1">{selectedProduct.title}</h1>
                                </div>

                                <div className="text-2xl md:text-3xl font-bold text-white tracking-wide">
                                    €{selectedProduct.price}
                                </div>

                                <p className="text-[#a0a0a0] text-sm md:text-base leading-relaxed font-light">
                                    {selectedProduct.description}
                                </p>

                                <div className="border-t border-b border-white/10 py-4 my-1 flex flex-col gap-3 text-sm text-[#a0a0a0]">
                                    <div className="flex items-center justify-between">
                                        <span>Disponibilidad:</span>
                                        <span className="text-white font-medium flex items-center gap-1.5"><i className="bi bi-circle-fill text-[8px] text-emerald-500"></i> En Stock Global</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span>Envío:</span>
                                        <span className="text-white font-medium">Estándar Seguro / Directo</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span>Garantía:</span>
                                        <span className="text-white font-medium">30 Días de Devolución</span>
                                    </div>
                                </div>

                                <div className="flex items-center gap-4 pt-2">
                                    <a 
                                        href={selectedProduct.link}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex-1 py-4 bg-white text-[#050505] rounded-full font-semibold text-sm hover:bg-[#ff0033] hover:text-white transition-all text-center shadow-2xl flex items-center justify-center gap-2 group min-h-[48px] active:scale-95"
                                    >
                                        <span>Comprar Artefacto</span>
                                        <i className="bi bi-box-arrow-up-right group-hover:translate-x-0.5 transition-transform"></i>
                                    </a>

                                    <button 
                                        onClick={() => toggleWishlist(selectedProduct.id)}
                                        className={`p-4 rounded-full border transition-all min-w-[48px] min-h-[48px] flex items-center justify-center active:scale-95 ${
                                            wishlist.includes(selectedProduct.id) 
                                                ? 'bg-[#ff0033] border-[#ff0033] text-white' 
                                                : 'bg-[#111111] border-white/10 text-[#a0a0a0] hover:text-white'
                                        }`}
                                        title="Guardar en biblioteca"
                                    >
                                        <i className={`bi bi-bookmark${wishlist.includes(selectedProduct.id) ? '-fill' : ''} text-lg`}></i>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {currentView === 'settings' && (
                    <div className="flex flex-col h-full overflow-y-auto pr-0 md:pr-2 pb-16 max-w-2xl">
                        <header className="mb-6">
                            <div className="flex items-center gap-3 mb-1.5">
                                <span className="text-xs uppercase tracking-[0.25em] text-[#a0a0a0]">Preferencias</span>
                                <span className="w-1 h-1 rounded-full bg-[#ff0033]"></span>
                                <span className="text-xs font-mono text-[#a0a0a0]">Sistema V2.4</span>
                            </div>
                            <h1 className="text-2xl md:text-4xl font-light text-white tracking-tight">Configuración del Entorno</h1>
                        </header>

                        <div className="flex flex-col gap-4">
                            <div className="bg-[#111111] border border-white/5 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                <div>
                                    <h3 className="text-white font-medium text-base">Densidad de Polvo Estelar</h3>
                                    <p className="text-[#a0a0a0] text-xs mt-0.5">Ajusta la cantidad de partículas estelares de fondo.</p>
                                </div>
                                <div className="flex items-center gap-2">
                                    {['Baja', 'Media', 'Alta'].map(density => (
                                        <button 
                                            key={density}
                                            onClick={() => setSettings(s => ({ ...s, stardustDensity: density }))}
                                            className={`px-3.5 py-2.5 rounded-lg text-xs font-medium transition-colors min-h-[44px] active:scale-95 ${
                                                settings.stardustDensity === density ? 'bg-white text-[#050505]' : 'bg-white/5 text-[#a0a0a0] hover:text-white'
                                            }`}
                                        >
                                            {density}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="bg-[#111111] border border-white/5 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                <div>
                                    <h3 className="text-white font-medium text-base">Velocidad del Carrusel</h3>
                                    <p className="text-[#a0a0a0] text-xs mt-0.5">Velocidad de desplazamiento automático en el inicio.</p>
                                </div>
                                <div className="flex items-center gap-2">
                                    {[40, 70, 100].map(speed => (
                                        <button 
                                            key={speed}
                                            onClick={() => setSettings(s => ({ ...s, autoPlaySpeed: speed }))}
                                            className={`px-3.5 py-2.5 rounded-lg text-xs font-medium transition-colors min-h-[44px] active:scale-95 ${
                                                settings.autoPlaySpeed === speed ? 'bg-white text-[#050505]' : 'bg-white/5 text-[#a0a0a0] hover:text-white'
                                            }`}
                                        >
                                            {speed === 40 ? 'Lento' : speed === 70 ? 'Normal' : 'Rápido'}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="bg-[#111111] border border-white/5 rounded-2xl p-5 flex items-center justify-between">
                                <div>
                                    <h3 className="text-white font-medium text-base">Efectos de Sonido Hápticos</h3>
                                    <p className="text-[#a0a0a0] text-xs mt-0.5">Reproducir sutiles tonos de retroalimentación.</p>
                                </div>
                                <button 
                                    onClick={() => setSettings(s => ({ ...s, soundEffects: !s.soundEffects }))}
                                    className={`w-14 h-8 rounded-full transition-colors relative p-1 min-h-[32px] active:scale-95 ${settings.soundEffects ? 'bg-[#ff0033]' : 'bg-white/10'}`}
                                >
                                    <div className={`w-6 h-6 rounded-full bg-white transition-transform ${settings.soundEffects ? 'translate-x-6' : 'translate-x-0'}`} />
                                </button>
                            </div>
                        </div>
                    </div>
                )}

            </main>

            {isSearchOpen && (
                <div className="fixed inset-0 z-50 bg-[#050505]/95 backdrop-blur-xl flex flex-col items-center pt-16 px-4 md:px-6 animate-fade-in">
                    <div className="w-full max-w-xl flex items-center justify-between mb-6">
                        <span className="text-xs uppercase tracking-[0.25em] text-[#a0a0a0]">Búsqueda Global</span>
                        <button 
                            onClick={() => setIsSearchOpen(false)}
                            className="p-3 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center active:scale-95"
                        >
                            <i className="bi bi-x-lg text-base"></i>
                        </button>
                    </div>

                    <div className="w-full max-w-xl relative mb-6">
                        <i className="bi bi-search absolute left-4 top-1/2 -translate-y-1/2 text-[#a0a0a0] text-lg"></i>
                        <input 
                            type="text" 
                            autoFocus
                            placeholder="Escribe para buscar artefactos cósmicos..."
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full bg-[#111111] border border-white/10 rounded-2xl pl-12 pr-4 py-4 text-white text-base md:text-lg placeholder-[#a0a0a0] focus:outline-none focus:border-[#ff0033] shadow-2xl"
                        />
                    </div>

                    <div className="w-full max-w-xl flex flex-col gap-2 max-h-[55vh] overflow-y-auto pb-16">
                        {products.filter(p => p.title.toLowerCase().includes(searchQuery.toLowerCase())).slice(0, 5).map(product => (
                            <div 
                                key={product.id}
                                onClick={() => {
                                    setSelectedProduct(product);
                                    setCurrentView('product-detail');
                                    setIsSearchOpen(false);
                                    setSearchQuery('');
                                }}
                                className="flex items-center gap-4 p-3.5 bg-[#111111] border border-white/5 rounded-xl hover:border-white/20 cursor-pointer transition-all min-h-[56px] active:scale-[0.98]"
                            >
                                <img src={product.imageUrl} alt="" className="w-12 h-12 rounded-lg object-cover flex-shrink-0" />
                                <div className="flex-1 min-w-0">
                                    <h4 className="text-white font-medium text-sm truncate">{product.title}</h4>
                                    <span className="text-[#a0a0a0] text-xs font-mono">{product.category} — €{product.price}</span>
                                </div>
                                <i className="bi bi-chevron-right text-[#a0a0a0] mr-2"></i>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
