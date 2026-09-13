import React, { useState, useEffect } from 'react';
import { UserSettings } from '../types';
import { BsSolidIcon } from './BootstrapIcons';
import { getLunarDayInfo } from '../utils/lunarCalculations';
import {
  initTiunSdk,
  openTiunCheckout,
  openTiunLogin,
  logoutTiun,
  startTiunTimePass,
  subscribeToTiun,
  TiunUserState
} from '../services/tiunService';

interface LaunchGrowthHubProps {
  settings: UserSettings;
  onOpenFeedback: () => void;
  onNavigateTab: (tabId: string) => void;
}

export const LaunchGrowthHub: React.FC<LaunchGrowthHubProps> = ({
  settings,
  onOpenFeedback,
  onNavigateTab
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'shareable' | 'creators' | 'authority' | 'pricing' | 'tiun' | 'funnel'>('shareable');
  
  // Tiun SDK State
  const [tiunState, setTiunState] = useState<TiunUserState>({
    isAuthenticated: false,
    user: null,
    snippetId: '',
    isReady: false,
    mode: 'demo'
  });
  const [customSnippetInput, setCustomSnippetInput] = useState<string>('');
  const [tiunActionStatus, setTiunActionStatus] = useState<string>('');

  useEffect(() => {
    initTiunSdk();
    const unsub = subscribeToTiun((state) => {
      setTiunState(state);
    });
    return unsub;
  }, []);

  const handleUpdateSnippet = (e: React.FormEvent) => {
    e.preventDefault();
    if (customSnippetInput.trim()) {
      initTiunSdk(customSnippetInput.trim());
      setTiunActionStatus('Snippet ID actualizado y SDK reinicializado.');
      setTimeout(() => setTiunActionStatus(''), 3000);
    }
  };

  const handleTiunCheckout = async (productId: string) => {
    setTiunActionStatus(`Abriendo checkout Tiun para ${productId}...`);
    const res = await openTiunCheckout(productId);
    if (!res.success && res.message) {
      setTiunActionStatus(res.message);
    } else {
      setTiunActionStatus('Checkout iniciado correctamente.');
    }
    setTimeout(() => setTiunActionStatus(''), 4000);
  };
  
  // Shareable tool state
  const [selectedCity, setSelectedCity] = useState<string>('Madrid, España');
  const [shareYear, setShareYear] = useState<number>(2026);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [copiedEmbed, setCopiedEmbed] = useState<boolean>(false);
  const [widgetTheme, setWidgetTheme] = useState<'dark' | 'void' | 'nebula'>('void');
  const [widgetSize, setWidgetSize] = useState<'compact' | 'standard' | 'wide'>('standard');

  // API Suite Explorer state
  const [selectedEndpoint, setSelectedEndpoint] = useState<string>('/api/lunar-data');
  const [apiMonth, setApiMonth] = useState<number>(8);
  const [apiDate, setApiDate] = useState<string>('2026-08-18');
  const [apiRangeFrom, setApiRangeFrom] = useState<string>('2026-06-01');
  const [apiRangeTo, setApiRangeTo] = useState<string>('2026-08-31');
  const [apiEventsYear, setApiEventsYear] = useState<number>(2026);
  const [apiSvgSize, setApiSvgSize] = useState<number>(140);
  const [apiSvgGlow, setApiSvgGlow] = useState<boolean>(true);
  const [contextQuery, setContextQuery] = useState<string>('perseids meteor shower peak dates moon phase');
  const [apiResult, setApiResult] = useState<string>('');
  const [apiLoading, setApiLoading] = useState<boolean>(false);
  const [apiSnippetLang, setApiSnippetLang] = useState<'curl' | 'js' | 'python'>('curl');
  const [apiCopiedCode, setApiCopiedCode] = useState<boolean>(false);

  // Founders pass form state
  const [creatorEmail, setCreatorEmail] = useState<string>('');
  const [creatorProfile, setCreatorProfile] = useState<string>('');
  const [creatorNiche, setCreatorNiche] = useState<string>('Astrofotografía');
  const [creatorSubmitted, setCreatorSubmitted] = useState<boolean>(false);

  // Popular astronomical hubs
  const CITIES = [
    { name: 'Madrid, España', lat: '40.4168', lon: '-3.7038', tz: 'Europe/Madrid' },
    { name: 'Observatorio Teide, Canarias', lat: '28.3000', lon: '-16.5100', tz: 'Atlantic/Canary' },
    { name: 'Desierto de Atacama, Chile', lat: '-23.8634', lon: '-69.1328', tz: 'America/Santiago' },
    { name: 'Mauna Kea, Hawái', lat: '19.8206', lon: '-155.4681', tz: 'Pacific/Honolulu' },
    { name: 'Sierra Nevada, Granada', lat: '37.0544', lon: '-3.3853', tz: 'Europe/Madrid' },
    { name: 'Ciudad de México, México', lat: '19.4326', lon: '-99.1332', tz: 'America/Mexico_City' },
    { name: 'Buenos Aires, Argentina', lat: '-34.6037', lon: '-58.3816', tz: 'America/Argentina/Buenos_Aires' },
    { name: 'Bogotá, Colombia', lat: '4.7110', lon: '-74.0721', tz: 'America/Bogota' },
  ];

  const shareUrl = `https://lunacal.app/calendario-lunar-${shareYear}?loc=${encodeURIComponent(selectedCity)}`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleShareTwitter = () => {
    const text = `🌙 Descubre el Calendario Lunar ${shareYear} para ${selectedCity} con cálculo sinódico J2000 exacto: ${shareUrl}`;
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`, '_blank');
  };

  const handleShareWhatsApp = () => {
    const text = `🌙 Calendario Lunar ${shareYear} para ${selectedCity} en alta precisión: ${shareUrl}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  };

  const handleShareReddit = () => {
    const title = `Calendario Lunar ${shareYear} interactivo para ${selectedCity} con fases y cálculo J2000`;
    window.open(`https://reddit.com/submit?url=${encodeURIComponent(shareUrl)}&title=${encodeURIComponent(title)}`, '_blank');
  };

  // Embed Widget Code
  const embedCode = `<iframe src="https://lunacal.app/embed?year=${shareYear}&theme=${widgetTheme}&size=${widgetSize}" width="${widgetSize === 'wide' ? '100%' : widgetSize === 'compact' ? '320' : '480'}" height="${widgetSize === 'wide' ? '420' : '360'}" frameborder="0" style="border-radius: 16px; border: 1px solid rgba(255,255,255,0.1); background: #050505;" title="LunaCal Widget"></iframe>`;

  const handleCopyEmbed = () => {
    navigator.clipboard.writeText(embedCode);
    setCopiedEmbed(true);
    setTimeout(() => setCopiedEmbed(false), 2000);
  };

  // Test Public API Suite
  const getActiveApiUrl = () => {
    if (selectedEndpoint === '/api/lunar-data') {
      return `/api/lunar-data?year=${shareYear}&month=${apiMonth}`;
    }
    if (selectedEndpoint === '/api/lunar-range') {
      return `/api/lunar-range?from=${apiRangeFrom}&to=${apiRangeTo}`;
    }
    if (selectedEndpoint === '/api/lunar-events') {
      return `/api/lunar-events?year=${apiEventsYear}`;
    }
    if (selectedEndpoint === '/api/lunar-svg') {
      return `/api/lunar-svg?date=${apiDate}&size=${apiSvgSize}&glow=${apiSvgGlow}`;
    }
    if (selectedEndpoint === '/api/context/search') {
      return `/api/context/search`;
    }
    return '/api/docs';
  };

  const getCodeSnippet = () => {
    const url = `https://lunacal.app${getActiveApiUrl()}`;
    if (selectedEndpoint === '/api/context/search') {
      if (apiSnippetLang === 'curl') {
        return `curl -X POST "${url}" \\
  -H "Content-Type: application/json" \\
  -d '{"query": "${contextQuery}", "limit": 5}'`;
      }
      if (apiSnippetLang === 'js') {
        return `// JavaScript ES6 / Fetch
const res = await fetch('${url}', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ query: '${contextQuery}', limit: 5 })
});
const data = await res.json();
console.log(data);`;
      }
      return `# Python 3 Requests
import requests

response = requests.post('${url}', json={
    'query': '${contextQuery}',
    'limit': 5
})
data = response.json()
print(data)`;
    }

    if (apiSnippetLang === 'curl') {
      return `curl -X GET "${url}" \\
  -H "Accept: application/json"`;
    }
    if (apiSnippetLang === 'js') {
      return `// JavaScript ES6 / Fetch
const res = await fetch('${url}');
const data = await res.json();
console.log(data);`;
    }
    return `# Python 3 Requests
import requests

response = requests.get('${url}')
data = response.json()
print(data)`;
  };

  const handleCopySnippet = () => {
    navigator.clipboard.writeText(getCodeSnippet());
    setApiCopiedCode(true);
    setTimeout(() => setApiCopiedCode(false), 2000);
  };

  const testLunarAPI = async () => {
    setApiLoading(true);
    try {
      const url = getActiveApiUrl();
      let res: Response;
      if (selectedEndpoint === '/api/context/search') {
        res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query: contextQuery, limit: 5 })
        });
      } else {
        res = await fetch(url);
      }

      if (selectedEndpoint === '/api/lunar-svg') {
        const text = await res.text();
        setApiResult(text);
      } else {
        const data = await res.json();
        setApiResult(JSON.stringify(data, null, 2));
      }
    } catch (e: any) {
      setApiResult(JSON.stringify({ error: 'Error al consultar API', details: e?.message }, null, 2));
    } finally {
      setApiLoading(false);
    }
  };

  // Submit Creator Founders Pass
  const handleSubmitCreator = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          intent: `Pase Creadores / Founders: ${creatorNiche}`,
          rating: 5,
          email: creatorEmail,
          allowInterview: true,
          notes: `Perfil/Canal: ${creatorProfile} | Nicho: ${creatorNiche}`,
          source: 'creators_founders_pass'
        })
      });
      setCreatorSubmitted(true);
    } catch {
      setCreatorSubmitted(true);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8 py-6 space-y-8 font-sans text-white">
      {/* Hero Sub-header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <div className="flex items-center space-x-2 text-xs font-mono text-[#ff0033] uppercase tracking-widest">
            <span className="h-2 w-2 rounded-full bg-[#ff0033] animate-ping" />
            <span>Plan Estratégico & Recursos de Difusión</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white mt-1">
            LunaCal Launch & Authority Hub
          </h1>
          <p className="text-xs sm:text-sm text-[#a0a0a0] mt-1 max-w-2xl">
            Herramientas públicas compartibles, widgets para observatorios, dataset abierto J2000, pase para creadores y modelo de monetización.
          </p>
        </div>

        <button
          onClick={onOpenFeedback}
          className="flex items-center space-x-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 px-4 py-2.5 text-xs font-medium text-white transition self-start md:self-auto cursor-pointer"
        >
          <BsSolidIcon name="bi-chat-square-text-fill" size={13} color="#ffffff" />
          <span>Enviar Feedback Directo</span>
        </button>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-2 border-b border-white/5 scrollbar-none">
        {[
          { id: 'shareable', label: '1. Herramienta Pública 2026', icon: 'bi-share-fill' },
          { id: 'creators', label: '2. Creadores & Pase Fundadores', icon: 'bi-stars' },
          { id: 'authority', label: '3. Widgets & API de Autoridad', icon: 'bi-code-slash' },
          { id: 'pricing', label: '4. Planes & Precios', icon: 'bi-credit-card-2-front-fill' },
          { id: 'tiun', label: '5. Tiun SDK & Monetización', icon: 'bi-wallet2' },
          { id: 'funnel', label: '6. Embudo 30 Días & Telemetría', icon: 'bi-graph-up-arrow' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveSubTab(tab.id as any)}
            className={`flex items-center space-x-2 rounded-xl px-3.5 py-2 text-xs font-medium whitespace-nowrap transition cursor-pointer ${
              activeSubTab === tab.id
                ? 'bg-white text-black font-bold shadow-lg'
                : 'bg-[#121212] text-[#a0a0a0] hover:text-white hover:bg-[#1c1c1c] border border-white/5'
            }`}
          >
            <BsSolidIcon name={tab.icon as any} size={12} color={activeSubTab === tab.id ? '#000000' : '#888888'} />
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* TAB 1: HERRAMIENTA PÚBLICA Y COMPARTIBLE */}
      {activeSubTab === 'shareable' && (
        <div className="space-y-6 animate-fade-in">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left: Location & Share Generator */}
            <div className="lg:col-span-7 rounded-2xl border border-white/10 bg-[#0c0c0c] p-5 sm:p-6 space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-white">“Calendario Lunar {shareYear} para mi Ubicación”</h2>
                  <p className="text-xs text-[#888888]">Genera y comparte una página optimizada para cualquier ciudad u observatorio</p>
                </div>
                <span className="rounded-full bg-green-500/10 text-green-400 border border-green-500/30 px-2.5 py-0.5 text-[10px] font-mono">
                  GRATIS & COMPARTIBLE
                </span>
              </div>

              {/* Selector de Ciudad */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-[#d4d4d4]">Seleccionar Ubicación u Observatorio:</label>
                <div className="grid grid-cols-2 sm:grid-cols-2 gap-2">
                  {CITIES.map((c) => (
                    <button
                      key={c.name}
                      onClick={() => setSelectedCity(c.name)}
                      className={`p-2.5 rounded-xl border text-left text-xs transition cursor-pointer ${
                        selectedCity === c.name
                          ? 'border-white bg-white/10 text-white font-bold'
                          : 'border-white/5 bg-[#141414] text-[#a0a0a0] hover:text-white hover:bg-[#1a1a1a]'
                      }`}
                    >
                      <div className="line-clamp-1">{c.name}</div>
                      <div className="text-[10px] font-mono text-[#777777]">{c.tz}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Selector de Año */}
              <div className="flex items-center space-x-3 pt-1">
                <span className="text-xs text-[#a0a0a0]">Año del ciclo:</span>
                {[2026, 2027, 2028].map((y) => (
                  <button
                    key={y}
                    onClick={() => setShareYear(y)}
                    className={`rounded-lg px-3 py-1 text-xs font-mono transition cursor-pointer ${
                      shareYear === y ? 'bg-white text-black font-bold' : 'bg-[#181818] text-[#888888] hover:text-white'
                    }`}
                  >
                    {y}
                  </button>
                ))}
              </div>

              {/* URL Compartible */}
              <div className="space-y-2 rounded-xl border border-white/10 bg-[#141414] p-3.5">
                <div className="flex items-center justify-between text-xs text-[#a0a0a0]">
                  <span>Enlace único público listo para compartir:</span>
                  <span className="text-[10px] font-mono text-green-400">Sin registro necesario</span>
                </div>
                <div className="flex items-center space-x-2">
                  <input
                    type="text"
                    readOnly
                    value={shareUrl}
                    className="flex-1 rounded-lg border border-white/10 bg-[#0a0a0a] px-3 py-2 text-xs font-mono text-[#eaeaea] focus:outline-none"
                  />
                  <button
                    onClick={handleCopyLink}
                    className="rounded-lg bg-white px-3.5 py-2 text-xs font-bold text-black hover:bg-neutral-200 transition cursor-pointer"
                  >
                    {copiedLink ? '¡Copiado!' : 'Copiar'}
                  </button>
                </div>
              </div>

              {/* 1-Click Social Share Buttons */}
              <div className="space-y-2 pt-2">
                <span className="text-xs font-semibold text-[#a0a0a0]">Difundir en comunidades de astrofotografía y astronomía:</span>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={handleShareTwitter}
                    className="flex items-center space-x-2 rounded-xl border border-white/10 bg-[#161616] px-3 py-2 text-xs text-white hover:bg-[#222222] transition cursor-pointer"
                  >
                    <span>𝕏 Compartir en Twitter / X</span>
                  </button>
                  <button
                    onClick={handleShareReddit}
                    className="flex items-center space-x-2 rounded-xl border border-white/10 bg-[#161616] px-3 py-2 text-xs text-white hover:bg-[#222222] transition cursor-pointer"
                  >
                    <span>Reddit (r/astrophotography)</span>
                  </button>
                  <button
                    onClick={handleShareWhatsApp}
                    className="flex items-center space-x-2 rounded-xl border border-white/10 bg-[#161616] px-3 py-2 text-xs text-white hover:bg-[#222222] transition cursor-pointer"
                  >
                    <span>WhatsApp / Telegram</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Right: Real-World Use Case Guides */}
            <div className="lg:col-span-5 space-y-4">
              <div className="rounded-2xl border border-white/10 bg-[#0c0c0c] p-5 space-y-3">
                <div className="flex items-center space-x-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#ff0033]/20 text-[#ff0033]">
                    📷
                  </span>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                    Caso 1: Astrofotografía Nocturna & Vía Láctea
                  </h3>
                </div>
                <p className="text-xs text-[#a0a0a0] leading-relaxed">
                  Planifica salidas en torno a la <strong>Luna Nueva (iluminación &lt; 3%)</strong> para conseguir cielos oscuros de Bortle 1-3. En {shareYear}, las mejores semanas de Vía Láctea coinciden con los novilunios de mayo a septiembre.
                </p>
                <button
                  onClick={() => onNavigateTab('calendar')}
                  className="text-xs font-bold text-white underline underline-offset-4 hover:text-[#ff0033] transition"
                >
                  Consultar noches sin luna en el Calendario →
                </button>
              </div>

              <div className="rounded-2xl border border-white/10 bg-[#0c0c0c] p-5 space-y-3">
                <div className="flex items-center space-x-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-md bg-blue-500/20 text-blue-400">
                    🔭
                  </span>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                    Caso 2: Observación de Relieve & Terminador
                  </h3>
                </div>
                <p className="text-xs text-[#a0a0a0] leading-relaxed">
                  El mejor momento para telescopio no es la luna llena, sino los <strong>Cuartos Creciente y Menguante (iluminación ~50%)</strong>, donde las sombras oblicuas resaltan cráteres como Copérnico y Tycho.
                </p>
                <button
                  onClick={() => onNavigateTab('editor')}
                  className="text-xs font-bold text-white underline underline-offset-4 hover:text-blue-400 transition"
                >
                  Inspeccionar en Luna Studio Editor →
                </button>
              </div>

              <div className="rounded-2xl border border-white/10 bg-[#0c0c0c] p-5 space-y-3">
                <div className="flex items-center space-x-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-md bg-amber-500/20 text-amber-400">
                    🎓
                  </span>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                    Caso 3: Docencia & Fichas Imprimibles
                  </h3>
                </div>
                <p className="text-xs text-[#a0a0a0] leading-relaxed">
                  Exporta fichas educativas A4 y pósteres vectoriales de alta definición listos para imprimir para estudiantes y aulas de ciencias.
                </p>
                <button
                  onClick={() => onNavigateTab('generator')}
                  className="text-xs font-bold text-white underline underline-offset-4 hover:text-amber-400 transition"
                >
                  Abrir Generador de Pósteres y Aulas →
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: CREADORES & PASE FUNDADORES */}
      {activeSubTab === 'creators' && (
        <div className="space-y-6 animate-fade-in">
          <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-[#111111] via-[#0a0a0a] to-[#140608] p-6 sm:p-8 space-y-6">
            <div className="max-w-2xl space-y-2">
              <span className="rounded-full bg-[#ff0033]/20 border border-[#ff0033]/40 px-3 py-1 text-[11px] font-mono text-[#ff0033]">
                PROGRAMA CREADORES PIONEROS (LIMITADO A 30 PLAZAS)
              </span>
              <h2 className="text-xl sm:text-2xl font-bold text-white">
                Acceso Pro Vitalicio a cambio de Feedback Real
              </h2>
              <p className="text-xs sm:text-sm text-[#a0a0a0] leading-relaxed">
                Si eres astrofotógrafo, divulgador científico, astrónomo aficionado, profesor o creador de contenido espacial, te otorgamos una <strong>cuenta Pro de por vida</strong> sin costo. Solo te pedimos probar la app y darnos tu opinión sincera.
              </p>
            </div>

            {creatorSubmitted ? (
              <div className="rounded-xl border border-green-500/30 bg-green-950/20 p-5 text-center space-y-2">
                <div className="text-2xl">✨</div>
                <h3 className="text-base font-bold text-white">¡Solicitud recibida con éxito!</h3>
                <p className="text-xs text-[#a0a0a0]">
                  Hemos registrado tus datos. Te contactaremos por email en menos de 24h con tus credenciales de acceso Pro Vitalicio.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmitCreator} className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-xs text-[#a0a0a0]">Tu Email:</label>
                  <input
                    type="email"
                    required
                    value={creatorEmail}
                    onChange={(e) => setCreatorEmail(e.target.value)}
                    placeholder="fotografo@universo.com"
                    className="w-full rounded-xl border border-white/10 bg-[#161616] px-3 py-2 text-xs text-white focus:border-white focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-[#a0a0a0]">Perfil / Red / Web / Observatorio:</label>
                  <input
                    type="text"
                    required
                    value={creatorProfile}
                    onChange={(e) => setCreatorProfile(e.target.value)}
                    placeholder="@astrofoto_insta o web.es"
                    className="w-full rounded-xl border border-white/10 bg-[#161616] px-3 py-2 text-xs text-white focus:border-white focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-[#a0a0a0]">Nicho principal:</label>
                  <div className="flex space-x-2">
                    <select
                      value={creatorNiche}
                      onChange={(e) => setCreatorNiche(e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-[#161616] px-3 py-2 text-xs text-white focus:border-white focus:outline-none"
                    >
                      <option value="Astrofotografía">Astrofotografía</option>
                      <option value="Observación con Telescopio">Observación Astronómica</option>
                      <option value="Educador / Profesor">Docente / Educación</option>
                      <option value="Divulgación Científica">Divulgación / Blog</option>
                    </select>
                    <button
                      type="submit"
                      className="rounded-xl bg-white px-4 py-2 text-xs font-bold text-black hover:bg-neutral-200 transition cursor-pointer whitespace-nowrap"
                    >
                      Reclamar Pase
                    </button>
                  </div>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: WIDGETS INSERTABLES & API DE AUTORIDAD */}
      {activeSubTab === 'authority' && (
        <div className="space-y-8 animate-fade-in">
          {/* 1. Embeddable Widget Generator */}
          <div className="rounded-2xl border border-white/10 bg-[#0c0c0c] p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-white">Widget Lunar Insertable para Blogs & Observatorios</h2>
                <p className="text-xs text-[#888888]">Copia el código iframe o script para mostrar las fases lunares en tiempo real en tu sitio web</p>
              </div>
              <span className="rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/30 px-2.5 py-0.5 text-[10px] font-mono self-start sm:self-auto">
                ENLACE DOFOLLOW AUTORIDAD
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1">
                <label className="text-xs text-[#a0a0a0]">Tamaño del Widget:</label>
                <select
                  value={widgetSize}
                  onChange={(e) => setWidgetSize(e.target.value as any)}
                  className="w-full rounded-xl border border-white/10 bg-[#161616] px-3 py-2 text-xs text-white focus:outline-none"
                >
                  <option value="compact">Compacto (320px - Barra lateral)</option>
                  <option value="standard">Estándar (480px - Tarjeta)</option>
                  <option value="wide">Panorámico (100% - Ancho completo)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs text-[#a0a0a0]">Tema Visual:</label>
                <select
                  value={widgetTheme}
                  onChange={(e) => setWidgetTheme(e.target.value as any)}
                  className="w-full rounded-xl border border-white/10 bg-[#161616] px-3 py-2 text-xs text-white focus:outline-none"
                >
                  <option value="void">Void (Negro Profundo)</option>
                  <option value="dark">Charcoal (Gris Carbón)</option>
                  <option value="nebula">Nebula (Púrpura Cósmico)</option>
                </select>
              </div>

              <div className="flex items-end">
                <button
                  onClick={handleCopyEmbed}
                  className="w-full rounded-xl bg-white py-2 px-4 text-xs font-bold text-black hover:bg-neutral-200 transition cursor-pointer shadow-lg"
                >
                  {copiedEmbed ? '¡Código Copiado!' : 'Copiar Código HTML Embed'}
                </button>
              </div>
            </div>

            <div className="rounded-xl border border-white/5 bg-[#080808] p-3 font-mono text-[11px] text-[#77b7ff] overflow-x-auto">
              <code>{embedCode}</code>
            </div>
          </div>

          {/* 2. Public API Suite & Interactive Developer Hub */}
          <div className="rounded-2xl border border-white/10 bg-[#0c0c0c] p-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/10 pb-4">
              <div>
                <div className="flex items-center space-x-2">
                  <span className="h-2 w-2 rounded-full bg-green-400 animate-pulse" />
                  <h2 className="text-base font-bold text-white">LunaCal REST API Suite (Open Dataset J2000)</h2>
                </div>
                <p className="text-xs text-[#888888] mt-0.5">
                  Endpoints REST abiertos de alta precisión para astronomía, rangos vacacionales, calendarios, eventos anuales e iconos vectoriales.
                </p>
              </div>
              <a
                href="/api/docs"
                target="_blank"
                rel="noreferrer"
                className="flex items-center space-x-1.5 font-mono text-xs text-blue-400 bg-blue-500/10 border border-blue-500/20 px-3 py-1.5 rounded-xl hover:bg-blue-500/20 transition self-start sm:self-auto cursor-pointer"
              >
                <BsSolidIcon name="bi-file-earmark-code" size={12} color="#60a5fa" />
                <span>OpenAPI / Docs JSON</span>
              </a>
            </div>

            {/* Endpoint Selector Tabs */}
            <div className="flex items-center space-x-2 overflow-x-auto pb-1 scrollbar-none">
              {[
                { id: '/api/lunar-data', name: 'GET /api/lunar-data', tag: 'Mes / Día' },
                { id: '/api/lunar-range', name: 'GET /api/lunar-range', tag: 'Rango / Temporada' },
                { id: '/api/lunar-events', name: 'GET /api/lunar-events', tag: 'Superlunas & Eventos' },
                { id: '/api/lunar-svg', name: 'GET /api/lunar-svg', tag: 'Vector SVG' },
                { id: '/api/context/search', name: 'POST /api/context/search', tag: 'Context.dev Web AI' },
                { id: '/api/docs', name: 'GET /api/docs', tag: 'Schema' },
              ].map((ep) => (
                <button
                  key={ep.id}
                  onClick={() => {
                    setSelectedEndpoint(ep.id);
                    setApiResult('');
                  }}
                  className={`px-3 py-2 rounded-xl text-xs font-mono transition cursor-pointer flex items-center space-x-2 whitespace-nowrap ${
                    selectedEndpoint === ep.id
                      ? 'bg-white text-black font-bold shadow-lg'
                      : 'bg-[#141414] text-[#a0a0a0] hover:text-white border border-white/5'
                  }`}
                >
                  <span>{ep.name}</span>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded ${selectedEndpoint === ep.id ? 'bg-black/10 text-black' : 'bg-white/10 text-neutral-400'}`}>
                    {ep.tag}
                  </span>
                </button>
              ))}
            </div>

            {/* Dynamic Parameter Controls */}
            <div className="rounded-xl border border-white/5 bg-[#121212] p-4 space-y-4">
              <div className="text-xs font-bold text-white flex items-center space-x-2">
                <BsSolidIcon name="bi-sliders" size={12} color="#ffffff" />
                <span>Parámetros de Consulta para <code className="text-[#ff0033] font-mono">{selectedEndpoint}</code></span>
              </div>

              {selectedEndpoint === '/api/lunar-data' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  <div>
                    <label className="text-[11px] text-[#a0a0a0] block mb-1">Año:</label>
                    <input
                      type="number"
                      value={shareYear}
                      onChange={(e) => setShareYear(parseInt(e.target.value, 10) || 2026)}
                      className="w-full rounded-xl border border-white/10 bg-[#1a1a1a] px-3 py-1.5 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-[#a0a0a0] block mb-1">Mes:</label>
                    <select
                      value={apiMonth}
                      onChange={(e) => setApiMonth(parseInt(e.target.value, 10))}
                      className="w-full rounded-xl border border-white/10 bg-[#1a1a1a] px-3 py-1.5 text-xs text-white"
                    >
                      {[1,2,3,4,5,6,7,8,9,10,11,12].map(m => (
                        <option key={m} value={m}>Mes {m}</option>
                      ))}
                    </select>
                  </div>
                  <div className="flex items-end">
                    <button
                      onClick={testLunarAPI}
                      disabled={apiLoading}
                      className="w-full rounded-xl bg-white text-black font-bold py-1.5 px-4 text-xs hover:bg-neutral-200 transition cursor-pointer shadow"
                    >
                      {apiLoading ? 'Ejecutando...' : 'Consultar /api/lunar-data'}
                    </button>
                  </div>
                </div>
              )}

              {selectedEndpoint === '/api/lunar-range' && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-[11px] text-[#a0a0a0] block mb-1">Fecha Inicio (from):</label>
                    <input
                      type="date"
                      value={apiRangeFrom}
                      onChange={(e) => setApiRangeFrom(e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-[#1a1a1a] px-3 py-1.5 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-[#a0a0a0] block mb-1">Fecha Fin (to):</label>
                    <input
                      type="date"
                      value={apiRangeTo}
                      onChange={(e) => setApiRangeTo(e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-[#1a1a1a] px-3 py-1.5 text-xs text-white"
                    />
                  </div>
                  <div className="flex items-end">
                    <button
                      onClick={testLunarAPI}
                      disabled={apiLoading}
                      className="w-full rounded-xl bg-white text-black font-bold py-1.5 px-4 text-xs hover:bg-neutral-200 transition cursor-pointer shadow"
                    >
                      {apiLoading ? 'Ejecutando...' : 'Consultar /api/lunar-range'}
                    </button>
                  </div>
                </div>
              )}

              {selectedEndpoint === '/api/lunar-events' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] text-[#a0a0a0] block mb-1">Año Astronómico:</label>
                    <input
                      type="number"
                      value={apiEventsYear}
                      onChange={(e) => setApiEventsYear(parseInt(e.target.value, 10) || 2026)}
                      className="w-full rounded-xl border border-white/10 bg-[#1a1a1a] px-3 py-1.5 text-xs text-white"
                    />
                  </div>
                  <div className="flex items-end">
                    <button
                      onClick={testLunarAPI}
                      disabled={apiLoading}
                      className="w-full rounded-xl bg-white text-black font-bold py-1.5 px-4 text-xs hover:bg-neutral-200 transition cursor-pointer shadow"
                    >
                      {apiLoading ? 'Ejecutando...' : 'Consultar Superlunas & Eventos'}
                    </button>
                  </div>
                </div>
              )}

              {selectedEndpoint === '/api/lunar-svg' && (
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="text-[11px] text-[#a0a0a0] block mb-1">Fecha YYYY-MM-DD:</label>
                    <input
                      type="date"
                      value={apiDate}
                      onChange={(e) => setApiDate(e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-[#1a1a1a] px-3 py-1.5 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-[#a0a0a0] block mb-1">Tamaño en px:</label>
                    <input
                      type="number"
                      min={32}
                      max={400}
                      value={apiSvgSize}
                      onChange={(e) => setApiSvgSize(parseInt(e.target.value, 10) || 120)}
                      className="w-full rounded-xl border border-white/10 bg-[#1a1a1a] px-3 py-1.5 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-[#a0a0a0] block mb-1">Resplandor (Glow):</label>
                    <select
                      value={apiSvgGlow ? 'true' : 'false'}
                      onChange={(e) => setApiSvgGlow(e.target.value === 'true')}
                      className="w-full rounded-xl border border-white/10 bg-[#1a1a1a] px-3 py-1.5 text-xs text-white"
                    >
                      <option value="true">Sí (Con Glow)</option>
                      <option value="false">No (Plano)</option>
                    </select>
                  </div>
                  <div className="flex items-end">
                    <button
                      onClick={testLunarAPI}
                      disabled={apiLoading}
                      className="w-full rounded-xl bg-white text-black font-bold py-1.5 px-4 text-xs hover:bg-neutral-200 transition cursor-pointer shadow"
                    >
                      {apiLoading ? 'Generando...' : 'Generar Vector SVG'}
                    </button>
                  </div>
                </div>
              )}

              {selectedEndpoint === '/api/context/search' && (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-2">
                      <label className="text-[11px] text-[#a0a0a0] block mb-1">Consulta de Búsqueda Web / Astrofotografía / Eventos:</label>
                      <input
                        type="text"
                        value={contextQuery}
                        onChange={(e) => setContextQuery(e.target.value)}
                        placeholder="Ej: perseids meteor shower peak dates moon phase"
                        className="w-full rounded-xl border border-white/10 bg-[#1a1a1a] px-3 py-1.5 text-xs text-white"
                      />
                    </div>
                    <div className="flex items-end">
                      <button
                        onClick={testLunarAPI}
                        disabled={apiLoading}
                        className="w-full rounded-xl bg-white text-black font-bold py-1.5 px-4 text-xs hover:bg-neutral-200 transition cursor-pointer shadow"
                      >
                        {apiLoading ? 'Buscando en la Web...' : 'Ejecutar Búsqueda Context.dev'}
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2 text-[11px] text-[#888888]">
                    <span>Sugerencias rápidas:</span>
                    {[
                      'perseids meteor shower peak dates moon phase',
                      'james webb space telescope moon latest discovery',
                      'best dark sky reserves spain canary islands'
                    ].map((sug) => (
                      <button
                        key={sug}
                        onClick={() => setContextQuery(sug)}
                        className="truncate max-w-[200px] underline hover:text-white cursor-pointer"
                      >
                        {sug}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {selectedEndpoint === '/api/docs' && (
                <div className="flex items-center justify-between">
                  <span className="text-xs text-[#a0a0a0]">Catálogo completo de especificación OpenAPI 3.0 para desarrollo e integración.</span>
                  <button
                    onClick={testLunarAPI}
                    disabled={apiLoading}
                    className="rounded-xl bg-white text-black font-bold py-1.5 px-4 text-xs hover:bg-neutral-200 transition cursor-pointer shadow"
                  >
                    {apiLoading ? 'Cargando...' : 'Cargar Schema OpenAPI'}
                  </button>
                </div>
              )}
            </div>

            {/* Code Generator & Snippets Tab */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <span className="text-xs text-[#a0a0a0]">Generar Código de Integración:</span>
                  {(['curl', 'js', 'python'] as const).map((lang) => (
                    <button
                      key={lang}
                      onClick={() => setApiSnippetLang(lang)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-mono transition cursor-pointer ${
                        apiSnippetLang === lang
                          ? 'bg-white/20 text-white font-bold border border-white/20'
                          : 'bg-white/5 text-[#888888] hover:text-white border border-transparent'
                      }`}
                    >
                      {lang === 'curl' ? 'cURL' : lang === 'js' ? 'JavaScript' : 'Python'}
                    </button>
                  ))}
                </div>

                <button
                  onClick={handleCopySnippet}
                  className="flex items-center space-x-1 px-3 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-xs text-white border border-white/10 transition cursor-pointer"
                >
                  <BsSolidIcon name="bi-clipboard" size={11} color="#ffffff" />
                  <span>{apiCopiedCode ? '¡Copiado!' : 'Copiar Código'}</span>
                </button>
              </div>

              <div className="rounded-xl border border-white/5 bg-[#080808] p-3 font-mono text-[11px] text-[#77b7ff] overflow-x-auto">
                <pre>{getCodeSnippet()}</pre>
              </div>
            </div>

            {/* Result Area / SVG Preview */}
            {apiResult && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white">Respuesta del Servidor (Status 200 OK):</span>
                  <button
                    onClick={() => setApiResult('')}
                    className="text-[11px] text-[#888888] hover:text-white underline cursor-pointer"
                  >
                    Limpiar
                  </button>
                </div>

                {selectedEndpoint === '/api/lunar-svg' ? (
                  <div className="rounded-xl border border-white/10 bg-[#060606] p-6 flex flex-col items-center justify-center space-y-3">
                    <div dangerouslySetInnerHTML={{ __html: apiResult }} />
                    <span className="text-xs text-[#a0a0a0] font-mono">Render SVG Vectorial Directo</span>
                  </div>
                ) : (
                  <pre className="max-h-72 overflow-y-auto rounded-xl border border-white/10 bg-[#060606] p-4 text-[11px] font-mono text-green-400">
                    {apiResult}
                  </pre>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: PLANES & MONETIZACIÓN */}
      {activeSubTab === 'pricing' && (
        <div className="space-y-6 animate-fade-in">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-white/10 pb-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-white">Monetización Transparente y Escalable</h2>
              <p className="text-xs text-[#888888]">Consulta básica 100% gratuita; herramientas de alta resolución para profesionales y aulas.</p>
            </div>
            <div className="flex items-center space-x-2">
              {tiunState.isAuthenticated ? (
                <div className="flex items-center space-x-2 bg-green-500/10 border border-green-500/30 px-3 py-1.5 rounded-xl text-xs text-green-400">
                  <span className="h-2 w-2 rounded-full bg-green-400 animate-pulse" />
                  <span>Suscrito: {tiunState.user?.email || 'Usuario Tiun'}</span>
                  <button
                    onClick={logoutTiun}
                    className="ml-2 text-[10px] text-[#ff0033] hover:underline cursor-pointer"
                  >
                    Salir
                  </button>
                </div>
              ) : (
                <button
                  onClick={openTiunLogin}
                  className="flex items-center space-x-1.5 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 px-3 py-1.5 text-xs text-white transition cursor-pointer"
                >
                  <BsSolidIcon name="bi-key-fill" size={12} color="#ffffff" />
                  <span>Ya soy suscriptor (Login OTP)</span>
                </button>
              )}
            </div>
          </div>

          {tiunActionStatus && (
            <div className="rounded-xl border border-blue-500/30 bg-blue-500/10 p-3 text-xs text-blue-300 flex items-center space-x-2">
              <span className="h-2 w-2 rounded-full bg-blue-400 animate-ping" />
              <span>{tiunActionStatus}</span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Plan 1: Gratis */}
            <div className="rounded-2xl border border-white/10 bg-[#0c0c0c] p-5 space-y-4 flex flex-col justify-between">
              <div className="space-y-3">
                <span className="text-xs font-mono uppercase tracking-widest text-[#a0a0a0]">GRATUITO</span>
                <div className="text-2xl font-bold text-white">0 € <span className="text-xs font-normal text-[#888888]">/ siempre</span></div>
                <p className="text-xs text-[#a0a0a0]">Para aficionados y consultas diarias de fases lunares.</p>
                <ul className="space-y-2 text-xs text-[#d0d0d0] pt-2 border-t border-white/5">
                  <li className="flex items-center space-x-2"><span>✓</span><span>Calendario interactivo</span></li>
                  <li className="flex items-center space-x-2"><span>✓</span><span>Fases y porcentaje exacto</span></li>
                  <li className="flex items-center space-x-2"><span>✓</span><span>Exportación estándar</span></li>
                </ul>
              </div>
              <button
                onClick={() => onNavigateTab('calendar')}
                className="w-full rounded-xl border border-white/20 bg-white/5 py-2 text-xs font-semibold text-white hover:bg-white/10 transition"
              >
                Usar Gratis
              </button>
            </div>

            {/* Plan 2: Pro */}
            <div className="rounded-2xl border border-[#ff0033]/40 bg-gradient-to-b from-[#160a0a] to-[#0c0c0c] p-5 space-y-4 flex flex-col justify-between relative shadow-xl">
              <div className="absolute -top-2.5 right-4 rounded-full bg-[#ff0033] px-2.5 py-0.5 text-[9px] font-bold text-white uppercase tracking-wider">
                MÁS POPULAR
              </div>
              <div className="space-y-3">
                <span className="text-xs font-mono uppercase tracking-widest text-[#ff0033]">PRO ASTRO</span>
                <div className="text-2xl font-bold text-white">5,90 € <span className="text-xs font-normal text-[#888888]">/ mes</span></div>
                <p className="text-xs text-[#a0a0a0]">Para fotógrafos, diseñadores y astrónomos exigentes.</p>
                <ul className="space-y-2 text-xs text-[#d0d0d0] pt-2 border-t border-white/5">
                  <li className="flex items-center space-x-2"><span>✓</span><span>Exportación 4K / 8K y Vector SVG</span></li>
                  <li className="flex items-center space-x-2"><span>✓</span><span>Sin marca de agua</span></li>
                  <li className="flex items-center space-x-2"><span>✓</span><span>Todos los 12 Layouts visuales</span></li>
                  <li className="flex items-center space-x-2"><span>✓</span><span>Alertas de Eclipses & Superlunas</span></li>
                </ul>
              </div>
              <button
                onClick={() => handleTiunCheckout('prod_pro_monthly')}
                className="w-full rounded-xl bg-white py-2 text-xs font-bold text-black hover:bg-neutral-200 transition cursor-pointer shadow-lg flex items-center justify-center space-x-1.5"
              >
                <BsSolidIcon name="bi-lightning-charge-fill" size={12} color="#000000" />
                <span>Suscribirse Pro (Tiun)</span>
              </button>
            </div>

            {/* Plan 3: Educación */}
            <div className="rounded-2xl border border-white/10 bg-[#0c0c0c] p-5 space-y-4 flex flex-col justify-between">
              <div className="space-y-3">
                <span className="text-xs font-mono uppercase tracking-widest text-amber-400">EDUCACIÓN & AULAS</span>
                <div className="text-2xl font-bold text-white">79 € <span className="text-xs font-normal text-[#888888]">/ año</span></div>
                <p className="text-xs text-[#a0a0a0]">Para colegios, institutos, museos y centros astronómicos.</p>
                <ul className="space-y-2 text-xs text-[#d0d0d0] pt-2 border-t border-white/5">
                  <li className="flex items-center space-x-2"><span>✓</span><span>Licencia para toda la clase</span></li>
                  <li className="flex items-center space-x-2"><span>✓</span><span>Fichas pedagógicas A4 imprimibles</span></li>
                  <li className="flex items-center space-x-2"><span>✓</span><span>Pósteres A3/A2 de alta resolución</span></li>
                </ul>
              </div>
              <button
                onClick={() => handleTiunCheckout('prod_education_annual')}
                className="w-full rounded-xl border border-white/20 bg-white/5 py-2 text-xs font-semibold text-white hover:bg-white/10 transition cursor-pointer flex items-center justify-center space-x-1.5"
              >
                <BsSolidIcon name="bi-mortarboard-fill" size={12} color="#ffffff" />
                <span>Comprar Licencia Aula</span>
              </button>
            </div>

            {/* Plan 4: Pase Fundadores */}
            <div className="rounded-2xl border border-yellow-500/30 bg-gradient-to-b from-[#1a1400] to-[#0c0c0c] p-5 space-y-4 flex flex-col justify-between">
              <div className="space-y-3">
                <span className="text-xs font-mono uppercase tracking-widest text-yellow-400">PASE FUNDADORES</span>
                <div className="text-2xl font-bold text-white">29 € <span className="text-xs font-normal text-[#888888]">/ pago único</span></div>
                <p className="text-xs text-[#a0a0a0]">Acceso Pro de por vida para los primeros 100 mecenas.</p>
                <ul className="space-y-2 text-xs text-[#d0d0d0] pt-2 border-t border-white/5">
                  <li className="flex items-center space-x-2"><span>✓</span><span>Pase Pro vitalicio sin suscripción</span></li>
                  <li className="flex items-center space-x-2"><span>✓</span><span>Todas las actualizaciones futuras</span></li>
                  <li className="flex items-center space-x-2"><span>✓</span><span>Insignia de Mecenas Fundador</span></li>
                </ul>
              </div>
              <button
                onClick={() => handleTiunCheckout('prod_founders_lifetime')}
                className="w-full rounded-xl bg-yellow-400 py-2 text-xs font-bold text-black hover:bg-yellow-300 transition cursor-pointer flex items-center justify-center space-x-1.5"
              >
                <BsSolidIcon name="bi-trophy-fill" size={12} color="#000000" />
                <span>Pase Vitalicio Fundador</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: TIUN SDK & BUSINESS HUB */}
      {activeSubTab === 'tiun' && (
        <div className="space-y-6 animate-fade-in">
          {/* Header */}
          <div className="rounded-2xl border border-white/10 bg-[#0c0c0c] p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex items-center space-x-3">
                <div className="h-10 w-10 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center text-white">
                  <BsSolidIcon name="bi-wallet2" size={18} color="#ffffff" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-white">Tiun Monetization & Growth SDK</h2>
                  <p className="text-xs text-[#888888]">
                    Pasarela unificada de cobros, suscripciones, pases por tiempo y Merchant of Record.
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <span className="flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-mono bg-green-500/10 text-green-400 border border-green-500/20">
                  <span className="h-2 w-2 rounded-full bg-green-400 animate-pulse" />
                  <span>SDK @tiun/sdk v0.9.1 Activo</span>
                </span>
              </div>
            </div>

            {/* Quick Actions Bar */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              <button
                onClick={() => handleTiunCheckout('prod_pro_monthly')}
                className="flex items-center justify-center space-x-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 p-3 text-xs text-white transition cursor-pointer"
              >
                <BsSolidIcon name="bi-credit-card-fill" size={14} color="#ffffff" />
                <span>Probar Checkout de Producto</span>
              </button>
              <button
                onClick={startTiunTimePass}
                className="flex items-center justify-center space-x-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 p-3 text-xs text-white transition cursor-pointer"
              >
                <BsSolidIcon name="bi-clock-fill" size={14} color="#ffffff" />
                <span>Probar Pase por Tiempo (Time-Based)</span>
              </button>
              <button
                onClick={openTiunLogin}
                className="flex items-center justify-center space-x-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 p-3 text-xs text-white transition cursor-pointer"
              >
                <BsSolidIcon name="bi-person-badge-fill" size={14} color="#ffffff" />
                <span>Modal de Login OTP (Suscriptores)</span>
              </button>
            </div>
          </div>

          {/* Configuration & Diagnostics Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Snippet ID Config */}
            <div className="rounded-2xl border border-white/10 bg-[#0c0c0c] p-6 space-y-4">
              <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                <BsSolidIcon name="bi-sliders" size={14} color="#ffffff" />
                <span>Configuración de Snippet Tiun</span>
              </h3>
              <p className="text-xs text-[#888888]">
                Obtén tu <code className="text-blue-300 font-mono">snippetId</code> en tu panel de control en{' '}
                <a
                  href="https://my.tiun.business"
                  target="_blank"
                  rel="noreferrer"
                  className="text-white underline hover:text-blue-400"
                >
                  my.tiun.business
                </a>{' '}
                para vincular cobros reales a tu cuenta bancaria.
              </p>

              <form onSubmit={handleUpdateSnippet} className="space-y-3">
                <label className="block text-xs text-[#a0a0a0]">Snippet ID Actual:</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={customSnippetInput}
                    onChange={(e) => setCustomSnippetInput(e.target.value)}
                    placeholder={tiunState.snippetId || 'Ej: snip_live_abc123...'}
                    className="flex-1 rounded-xl border border-white/10 bg-[#161616] px-3 py-2 text-xs text-white placeholder-neutral-600 focus:outline-none focus:border-white/30 font-mono"
                  />
                  <button
                    type="submit"
                    className="rounded-xl bg-white px-4 py-2 text-xs font-bold text-black hover:bg-neutral-200 transition cursor-pointer"
                  >
                    Guardar
                  </button>
                </div>
              </form>

              <div className="rounded-xl border border-white/5 bg-[#080808] p-3 text-xs space-y-1.5 font-mono text-[#a0a0a0]">
                <div className="flex justify-between">
                  <span>Modo:</span>
                  <span className="text-white font-bold">{tiunState.mode.toUpperCase()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Snippet Vinculado:</span>
                  <span className="text-white truncate max-w-[200px]">{tiunState.snippetId || 'Demo Sandbox'}</span>
                </div>
                <div className="flex justify-between">
                  <span>SDK Inicializado:</span>
                  <span className={tiunState.isReady ? 'text-green-400' : 'text-yellow-400'}>
                    {tiunState.isReady ? 'Listo (Ready)' : 'Inicializado'}
                  </span>
                </div>
              </div>
            </div>

            {/* Growth Automation & Product Entitlements */}
            <div className="rounded-2xl border border-white/10 bg-[#0c0c0c] p-6 space-y-4">
              <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                <BsSolidIcon name="bi-shield-lock-fill" size={14} color="#ffffff" />
                <span>Control de Acceso & Automatización de Crecimiento</span>
              </h3>
              <p className="text-xs text-[#888888]">
                El SDK verifica automáticamente el acceso a funciones avanzadas (Exportación 8K, Layouts exclusivos, alertas).
              </p>

              <div className="space-y-2">
                {[
                  { id: 'prod_pro_monthly', name: 'LunaCal Pro Astro', price: '5,90 €/mes', tag: 'Suscripción' },
                  { id: 'prod_education_annual', name: 'Licencia Aula & Colegios', price: '79 €/año', tag: 'Anual' },
                  { id: 'prod_founders_lifetime', name: 'Pase Mecenas Fundadores', price: '29 € único', tag: 'Vitalicio' },
                ].map((prod) => (
                  <div
                    key={prod.id}
                    className="flex items-center justify-between p-3 rounded-xl border border-white/5 bg-[#141414]"
                  >
                    <div>
                      <div className="text-xs font-bold text-white">{prod.name}</div>
                      <div className="text-[10px] text-[#888888] font-mono">{prod.id} • {prod.price}</div>
                    </div>
                    <button
                      onClick={() => handleTiunCheckout(prod.id)}
                      className="px-3 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] text-white border border-white/10 transition cursor-pointer"
                    >
                      Checkout
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: EMBUDO & MÉTRICAS DE ACTIVACIÓN */}
      {activeSubTab === 'funnel' && (
        <div className="space-y-6 animate-fade-in">
          <div className="rounded-2xl border border-white/10 bg-[#0c0c0c] p-6 space-y-5">
            <h2 className="text-base font-bold text-white">Embudo de Activación y Hoja de Ruta de 30 Días</h2>
            <p className="text-xs text-[#888888]">Mide usuarios reales que obtienen un resultado útil y regresan durante la semana.</p>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 pt-2">
              <div className="rounded-xl border border-white/5 bg-[#141414] p-4 text-center space-y-1">
                <div className="text-xs font-mono text-[#888888]">1. ABRIR CALENDARIO</div>
                <div className="text-xl font-bold text-white">100%</div>
                <div className="text-[10px] text-green-400">Entrada sin fricción</div>
              </div>
              <div className="rounded-xl border border-white/5 bg-[#141414] p-4 text-center space-y-1">
                <div className="text-xs font-mono text-[#888888]">2. CONSULTAR FECHA</div>
                <div className="text-xl font-bold text-white">78%</div>
                <div className="text-[10px] text-blue-400">Interacción de valor</div>
              </div>
              <div className="rounded-xl border border-white/5 bg-[#141414] p-4 text-center space-y-1">
                <div className="text-xs font-mono text-[#888888]">3. GENERAR / EDITAR</div>
                <div className="text-xl font-bold text-white">52%</div>
                <div className="text-[10px] text-yellow-400">Personalización</div>
              </div>
              <div className="rounded-xl border border-white/5 bg-[#141414] p-4 text-center space-y-1">
                <div className="text-xs font-mono text-[#888888]">4. EXPORTAR / FEEDBACK</div>
                <div className="text-xl font-bold text-[#ff0033]">34%</div>
                <div className="text-[10px] text-[#ff0033]">Retención & Éxito</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
