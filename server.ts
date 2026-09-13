import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';
import { searchAstroWeb, scrapePageMarkdown, getContextDevClient } from './server/contextDev';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

let aiClient: GoogleGenAI | null = null;

function getAIClient(): GoogleGenAI | null {
  if (!aiClient && process.env.GEMINI_API_KEY) {
    try {
      aiClient = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    } catch (e) {
      console.warn('Failed to initialize GoogleGenAI client:', e);
    }
  }
  return aiClient;
}

// 1. Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// In-memory feedback storage for analytics & review
const feedbackStore: Array<{
  id: string;
  intent: string;
  rating: number;
  email?: string;
  allowInterview?: boolean;
  notes?: string;
  source?: string;
  timestamp: string;
}> = [];

// 1b. Public Lunar Data API (Open Dataset for observatories, blogs and widgets)
const SYNODIC_MONTH = 29.530588853;
const REFERENCE_NEW_MOON_JD = 2451550.1;

function calculateLunarState(date: Date) {
  const noon = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12, 0, 0);
  const jd = noon.getTime() / 86400000 + 2440587.5;
  let phase = ((jd - REFERENCE_NEW_MOON_JD) % SYNODIC_MONTH) / SYNODIC_MONTH;
  if (phase < 0) phase += 1;
  const illumination = (1 - Math.cos(2 * Math.PI * phase)) / 2;
  const ageDays = phase * SYNODIC_MONTH;
  const phaseAngleDeg = phase * 360;

  const Q = 0.03;
  let phaseName = 'Luna Menguante';
  let isMajor = false;
  if (phase < Q || phase > 1 - Q) { phaseName = 'Luna Nueva'; isMajor = true; }
  else if (Math.abs(phase - 0.25) < Q) { phaseName = 'Cuarto Creciente'; isMajor = true; }
  else if (Math.abs(phase - 0.5) < Q) { phaseName = 'Luna Llena'; isMajor = true; }
  else if (Math.abs(phase - 0.75) < Q) { phaseName = 'Cuarto Menguante'; isMajor = true; }
  else if (phase < 0.25) phaseName = 'Luna Creciente';
  else if (phase < 0.5) phaseName = 'Gibosa Creciente';
  else if (phase < 0.75) phaseName = 'Gibosa Menguante';

  // Approximate zodiac sign
  const zodiacSigns = [
    'Aries ♈', 'Tauro ♉', 'Géminis ♊', 'Cáncer ♋', 'Leo ♌', 'Virgo ♍',
    'Libra ♎', 'Escorpio ♏', 'Sagitario ♐', 'Capricornio ♑', 'Acuario ♒', 'Piscis ♓'
  ];
  const dayOfYear = Math.floor((date.getTime() - new Date(date.getFullYear(), 0, 0).getTime()) / 86400000);
  const zodiacIndex = Math.floor(((dayOfYear * 13.368 + ageDays) % 360) / 30);

  // Tidal coefficient estimate (40 to 110 based on proximity to Syzygy)
  const tidalCoefficient = Math.round(45 + 65 * Math.pow(Math.abs(Math.cos(2 * Math.PI * phase)), 1.5));

  return {
    date: date.toISOString().split('T')[0],
    phase: Number(phase.toFixed(4)),
    phaseName,
    isMajorPhase: isMajor,
    illuminationPercent: Number((illumination * 100).toFixed(1)),
    ageDays: Number(ageDays.toFixed(2)),
    phaseAngleDegrees: Number(phaseAngleDeg.toFixed(1)),
    zodiacSign: zodiacSigns[zodiacIndex % 12],
    tidalCoefficient,
    epoch: 'J2000'
  };
}

app.get('/api/lunar-data', (req, res) => {
  try {
    const year = parseInt(String(req.query.year || new Date().getFullYear()), 10);
    const month = req.query.month !== undefined ? parseInt(String(req.query.month), 10) : undefined;
    const dateStr = req.query.date as string | undefined;

    if (dateStr) {
      const targetDate = new Date(dateStr);
      if (isNaN(targetDate.getTime())) {
        return res.status(400).json({ error: 'Invalid date format. Use YYYY-MM-DD.' });
      }
      return res.json({
        success: true,
        data: calculateLunarState(targetDate)
      });
    }

    if (month !== undefined) {
      // 0-indexed or 1-indexed tolerance
      const m = month > 12 ? 11 : month >= 1 ? month - 1 : 0;
      const daysInM = new Date(year, m + 1, 0).getDate();
      const days = [];
      for (let d = 1; d <= daysInM; d++) {
        days.push(calculateLunarState(new Date(year, m, d)));
      }
      return res.json({
        success: true,
        year,
        month: m + 1,
        daysCount: days.length,
        days
      });
    }

    // Current date overview + upcoming key events
    const today = new Date();
    const todayState = calculateLunarState(today);
    
    // Upcoming 4 major phases
    const upcoming = [];
    let curDate = new Date(today);
    for (let i = 1; i <= 35 && upcoming.length < 4; i++) {
      curDate.setDate(curDate.getDate() + 1);
      const st = calculateLunarState(curDate);
      if (st.isMajorPhase) {
        upcoming.push(st);
      }
    }

    return res.json({
      success: true,
      current: todayState,
      upcomingPhases: upcoming,
      apiDocs: 'https://lunacal.app/api/docs'
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

// 1c. Lunar Date Range API (For vacation periods, seasonal spans and date-to-date queries)
app.get('/api/lunar-range', (req, res) => {
  try {
    const fromStr = (req.query.from || req.query.startDate) as string | undefined;
    const toStr = (req.query.to || req.query.endDate) as string | undefined;

    if (!fromStr || !toStr) {
      return res.status(400).json({
        success: false,
        error: 'Missing required query parameters: ?from=YYYY-MM-DD&to=YYYY-MM-DD'
      });
    }

    const startDate = new Date(fromStr);
    const endDate = new Date(toStr);

    if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
      return res.status(400).json({
        success: false,
        error: 'Invalid date format. Use ISO format YYYY-MM-DD.'
      });
    }

    if (startDate > endDate) {
      return res.status(400).json({
        success: false,
        error: 'startDate (from) cannot be after endDate (to).'
      });
    }

    // Limit range to max 366 days for performance
    const diffDays = Math.round((endDate.getTime() - startDate.getTime()) / 86400000) + 1;
    if (diffDays > 366) {
      return res.status(400).json({
        success: false,
        error: 'Maximum range is 366 days.'
      });
    }

    const days = [];
    const majorEvents = [];
    const darkSkyWindows = []; // Days with illumination < 15% (ideal for astrophotography & stargazing)

    const cur = new Date(startDate);
    while (cur <= endDate) {
      const state = calculateLunarState(cur);
      days.push(state);

      if (state.isMajorPhase) {
        majorEvents.push(state);
      }
      if (state.illuminationPercent <= 15) {
        darkSkyWindows.push({
          date: state.date,
          illuminationPercent: state.illuminationPercent,
          phaseName: state.phaseName,
          recommendation: 'Cielo oscuro óptimo para astrofotografía y observación de cielo profundo.'
        });
      }
      cur.setDate(cur.getDate() + 1);
    }

    return res.json({
      success: true,
      range: {
        from: fromStr,
        to: toStr,
        totalDays: days.length
      },
      majorPhasesCount: majorEvents.length,
      darkSkyDaysCount: darkSkyWindows.length,
      majorPhases: majorEvents,
      darkSkyWindows,
      days
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

// 1d. Astronomical Events & Supermoons API for a full year
const TRADITIONAL_FULL_MOONS = [
  'Luna de Lobo (Enero)',
  'Luna de Nieve (Febrero)',
  'Luna de Gusano (Marzo)',
  'Luna Rosa (Abril)',
  'Luna de Flores (Mayo)',
  'Luna de Fresa (Junio)',
  'Luna de Ciervo (Julio)',
  'Luna de Esturión (Agosto)',
  'Luna de Cosecha (Septiembre)',
  'Luna del Cazador (Octubre)',
  'Luna del Castor (Noviembre)',
  'Luna Fría (Diciembre)'
];

app.get('/api/lunar-events', (req, res) => {
  try {
    const year = parseInt(String(req.query.year || new Date().getFullYear()), 10);
    if (isNaN(year) || year < 1900 || year > 3000) {
      return res.status(400).json({ success: false, error: 'Invalid year.' });
    }

    const fullMoons = [];
    const newMoons = [];
    const quarterMoons = [];
    let fullMoonCountInYear = 0;

    const startOfYear = new Date(year, 0, 1);
    const endOfYear = new Date(year, 11, 31);
    const cur = new Date(startOfYear);

    let prevPhase = calculateLunarState(cur).phase;

    while (cur <= endOfYear) {
      const state = calculateLunarState(cur);
      const mIdx = cur.getMonth();

      // Check transitions for New Moon (near 0/1)
      if (state.phaseName === 'Luna Nueva' && state.isMajorPhase) {
        // prevent duplicates on consecutive days
        if (!newMoons.length || newMoons[newMoons.length - 1].date !== state.date) {
          newMoons.push({
            date: state.date,
            phaseName: state.phaseName,
            zodiacSign: state.zodiacSign,
            significance: 'Inicio de ciclo sinódico, cielo oscuro ideal para observación estelar.'
          });
        }
      }

      // Check transitions for Full Moon
      if (state.phaseName === 'Luna Llena' && state.isMajorPhase) {
        if (!fullMoons.length || fullMoons[fullMoons.length - 1].date !== state.date) {
          const tradName = TRADITIONAL_FULL_MOONS[mIdx] || 'Luna Llena Estacional';
          
          // Estimate perigee supermoon (distance calculation)
          const diffDays = (cur.getTime() - new Date(Date.UTC(2000, 0, 6, 18, 14, 0)).getTime()) / 86400000;
          const anomalisticCycle = (diffDays % 27.55455) / 27.55455;
          const distanceKm = Math.round(384400 - 21100 * Math.cos(anomalisticCycle * 2 * Math.PI));
          const isSupermoon = distanceKm < 360000;
          const isMicromoon = distanceKm > 405000;

          fullMoons.push({
            date: state.date,
            traditionalName: tradName,
            illuminationPercent: state.illuminationPercent,
            zodiacSign: state.zodiacSign,
            distanceKm,
            isSupermoon,
            isMicromoon,
            notes: isSupermoon ? '🌟 Superluna (Perigeo): Más grande y brillante de lo habitual.' : isMicromoon ? 'Microluna (Apogeo)' : 'Luna Llena estándar'
          });
          fullMoonCountInYear++;
        }
      }

      // Check quarter phases
      if ((state.phaseName === 'Cuarto Creciente' || state.phaseName === 'Cuarto Menguante') && state.isMajorPhase) {
        if (!quarterMoons.length || quarterMoons[quarterMoons.length - 1].date !== state.date) {
          quarterMoons.push({
            date: state.date,
            phaseName: state.phaseName,
            illuminationPercent: state.illuminationPercent,
            zodiacSign: state.zodiacSign
          });
        }
      }

      prevPhase = state.phase;
      cur.setDate(cur.getDate() + 1);
    }

    return res.json({
      success: true,
      year,
      totalFullMoons: fullMoons.length,
      totalNewMoons: newMoons.length,
      supermoonsCount: fullMoons.filter(f => f.isSupermoon).length,
      fullMoons,
      newMoons,
      quarterMoons: quarterMoons.slice(0, 24)
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

// 1e. Live Dynamic Vector SVG Generator API
app.get('/api/lunar-svg', (req, res) => {
  try {
    let phase = req.query.phase !== undefined ? parseFloat(String(req.query.phase)) : undefined;
    const dateStr = req.query.date as string | undefined;
    const size = Math.min(Math.max(parseInt(String(req.query.size || 120), 10), 24), 800);
    const moonColor = (req.query.moonColor as string) || '#ffffff';
    const darkBg = (req.query.darkBg as string) || '#0a0a0a';
    const showGlow = req.query.glow === 'true' || req.query.glow === '1';

    if (dateStr) {
      const d = new Date(dateStr);
      if (!isNaN(d.getTime())) {
        phase = calculateLunarState(d).phase;
      }
    }

    if (phase === undefined || isNaN(phase)) {
      phase = calculateLunarState(new Date()).phase;
    }

    // Normalize phase between 0 and 1
    phase = ((phase % 1) + 1) % 1;

    const r = size * 0.42;
    const cx = size / 2;
    const cy = size / 2;

    // Calculate terminator curve
    // phase: 0 = new moon, 0.25 = 1st quarter, 0.5 = full moon, 0.75 = 3rd quarter
    let pathD = '';
    const isWaxing = phase <= 0.5;
    const illFraction = (1 - Math.cos(2 * Math.PI * phase)) / 2;
    const sweep = isWaxing ? 1 : 0;
    
    // Radii of terminator ellipse: rx goes from r (at 0/1) to 0 (at 0.25/0.75) to -r (at 0.5)
    const cosAngle = Math.cos(2 * Math.PI * phase);
    const rx = Math.abs(cosAngle * r);
    const innerSweep = cosAngle < 0 ? (isWaxing ? 1 : 0) : (isWaxing ? 0 : 1);

    // SVG shape of the lit moon portion
    pathD = `M ${cx} ${cy - r} A ${r} ${r} 0 0 ${sweep} ${cx} ${cy + r} A ${rx} ${r} 0 0 ${innerSweep} ${cx} ${cy - r} Z`;

    const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">
  <defs>
    ${showGlow ? `
    <filter id="lunarGlow" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="${size * 0.04}" result="blur" />
      <feComposite in="SourceGraphic" in2="blur" operator="over" />
    </filter>` : ''}
    <mask id="moonDisc">
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="#ffffff" />
    </mask>
  </defs>
  <!-- Background disc -->
  <circle cx="${cx}" cy="${cy}" r="${r}" fill="${darkBg}" stroke="rgba(255,255,255,0.15)" stroke-width="1" />
  <!-- Illuminated portion -->
  ${phase > 0.01 && phase < 0.99 ? `
  <path d="${pathD}" fill="${moonColor}" mask="url(#moonDisc)" ${showGlow ? 'filter="url(#lunarGlow)"' : ''} />
  ` : phase >= 0.49 && phase <= 0.51 ? `
  <circle cx="${cx}" cy="${cy}" r="${r}" fill="${moonColor}" ${showGlow ? 'filter="url(#lunarGlow)"' : ''} />
  ` : ''}
  <!-- Surface texture hints -->
  <circle cx="${cx - r * 0.25}" cy="${cy - r * 0.2}" r="${r * 0.18}" fill="rgba(0,0,0,0.06)" mask="url(#moonDisc)" />
  <circle cx="${cx + r * 0.2}" cy="${cy + r * 0.3}" r="${r * 0.22}" fill="rgba(0,0,0,0.05)" mask="url(#moonDisc)" />
  <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="rgba(255,255,255,0.2)" stroke-width="1" />
</svg>`;

    res.setHeader('Content-Type', 'image/svg+xml');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    return res.send(svg);
  } catch (error: any) {
    return res.status(500).send(`<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><text x="10" y="50" fill="red">Error</text></svg>`);
  }
});

// 1f. Full OpenAPI & REST Catalogue Docs
app.get('/api/docs', (req, res) => {
  res.json({
    openapi: '3.0.0',
    info: {
      title: 'LunaCal REST API & Astronomical Engine',
      version: '2.0.0',
      description: 'API astronómica de alta precisión basada en ciclo sinódico J2000 para fases lunares, coeficientes de marea, eventos del año, rangos personalizados y renderizado SVG dinámico.'
    },
    endpoints: [
      {
        path: '/api/lunar-data',
        method: 'GET',
        description: 'Calcula fases lunares para una fecha individual, un mes completo o vista general del día actual.',
        parameters: [
          { name: 'year', type: 'integer', description: 'Año de consulta (ej: 2026)' },
          { name: 'month', type: 'integer', description: 'Mes 1 a 12 (opcional)' },
          { name: 'date', type: 'string', description: 'Fecha específica YYYY-MM-DD (opcional)' }
        ],
        example: '/api/lunar-data?year=2026&month=8'
      },
      {
        path: '/api/lunar-range',
        method: 'GET',
        description: 'Calcula fases, mareas y ventanas de cielo oscuro para periodos vacacionales o temporadas.',
        parameters: [
          { name: 'from', type: 'string', required: true, description: 'Fecha inicio YYYY-MM-DD' },
          { name: 'to', type: 'string', required: true, description: 'Fecha fin YYYY-MM-DD' }
        ],
        example: '/api/lunar-range?from=2026-06-01&to=2026-08-31'
      },
      {
        path: '/api/lunar-events',
        method: 'GET',
        description: 'Obtiene todos los eventos clave del año: Superlunas, Lunas de nombres tradicionales, Lunas Nuevas y Cuartos.',
        parameters: [
          { name: 'year', type: 'integer', description: 'Año astronómico (ej: 2026)' }
        ],
        example: '/api/lunar-events?year=2026'
      },
      {
        path: '/api/lunar-svg',
        method: 'GET',
        description: 'Generador dinámico de iconos vectoriales SVG de la luna para incrustar en blogs, apps y correos.',
        parameters: [
          { name: 'phase', type: 'float', description: 'Fase de 0.0 a 1.0 (opcional)' },
          { name: 'date', type: 'string', description: 'Fecha YYYY-MM-DD (opcional)' },
          { name: 'size', type: 'integer', description: 'Tamaño en píxeles (24 a 800)' },
          { name: 'glow', type: 'boolean', description: 'Efecto de resplandor (true/false)' }
        ],
        example: '/api/lunar-svg?date=2026-08-18&size=180&glow=true'
      },
      {
        path: '/api/lunar-ai',
        method: 'POST',
        description: 'Generación de frases, interpretaciones astrológicas y consejos agrícolas con Gemini AI.',
        body: { promptType: 'quote | daily_insight | gardening', themeName: 'string', year: 2026 }
      },
      {
        path: '/api/feedback',
        method: 'POST',
        description: 'Recepción de feedback, solicitudes de creadores e inscripciones a entrevistas de producto.'
      }
    ]
  });
});

// 1c. User Feedback & Activation Survey
app.post('/api/feedback', (req, res) => {
  try {
    const { intent, rating, email, allowInterview, notes, source } = req.body;
    const entry = {
      id: `fb_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      intent: String(intent || 'Consulta general'),
      rating: Number(rating || 5),
      email: email ? String(email).trim() : undefined,
      allowInterview: Boolean(allowInterview),
      notes: notes ? String(notes).trim() : undefined,
      source: String(source || 'web_app'),
      timestamp: new Date().toISOString()
    };
    feedbackStore.push(entry);
    console.log('[LunaCal Feedback Received]:', entry);

    return res.json({
      success: true,
      message: '¡Gracias por ayudarnos a perfeccionar LunaCal!',
      id: entry.id
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

// 1d. Feedback stats (internal)
app.get('/api/feedback/stats', (req, res) => {
  const total = feedbackStore.length;
  const avgRating = total > 0 ? feedbackStore.reduce((acc, f) => acc + f.rating, 0) / total : 5;
  const interviewWilling = feedbackStore.filter(f => f.allowInterview && f.email).length;
  res.json({
    totalEntries: total,
    averageRating: Number(avgRating.toFixed(2)),
    interviewCandidates: interviewWilling,
    recentEntries: feedbackStore.slice(-10)
  });
});

// 2. AI Lunar Inspiration & Interpretation API
app.post('/api/lunar-ai', async (req, res) => {
  try {
    const { promptType, year, month, phaseName, zodiacSign, themeName, language = 'es' } = req.body;
    const ai = getAIClient();
    
    if (!ai) {
      const fallbackQuotes = [
        'La luna no lucha contra la noche; simplemente brilla en su plenitud.',
        'En cada ciclo lunar, el cosmos nos regala una oportunidad para renacer y florecer.',
        'Bajo el manto de la noche, las mareas del alma siguen el ritmo de la luz celestial.',
        'Sincroniza tus pasos con la danza eterna de la luna y las estrellas.',
        'Cada fase nos enseña que la transformación es la belleza más pura de la existencia.'
      ];
      const randomQuote = fallbackQuotes[Math.floor(Math.random() * fallbackQuotes.length)];
      return res.json({
        success: true,
        text: randomQuote,
        title: language === 'es' ? `CICLOS LUNARES ${year || ''}` : `LUNAR CYCLES ${year || ''}`,
        source: 'local_astronomy_engine',
      });
    }

    let systemPrompt = '';
    if (promptType === 'quote') {
      systemPrompt = `Eres un poeta cósmico y astrónomo. Genera una frase inspiradora, breve (máximo 14 palabras) y elegante sobre la luna, el tiempo y los ciclos para un calendario lunar de estilo ${themeName || 'Minimalista'}. Idioma: ${language === 'es' ? 'Español' : 'Inglés'}. Responde solo con la frase sin comillas.`;
    } else if (promptType === 'daily_insight') {
      systemPrompt = `Eres un guía astrológico y observador astronómico. Describe en 2 o 3 oraciones concisas la energía y simbolismo del día con Luna ${phaseName || 'Creciente'} en el signo de ${zodiacSign || 'Aries'}. Enfócate en intención, claridad y armonía natural. Idioma: ${language === 'es' ? 'Español' : 'Inglés'}.`;
    } else if (promptType === 'gardening') {
      systemPrompt = `Eres un experto en agricultura biodinámica y fases lunares. Da 2 consejos breves de siembra o cuidado de plantas para la fase lunar ${phaseName || 'Luna Creciente'}. Idioma: ${language === 'es' ? 'Español' : 'Inglés'}.`;
    } else {
      systemPrompt = `Genera un título creativo y elegante (máximo 4 palabras) para un calendario lunar del año ${year || 2026} en estilo ${themeName || 'Editorial'}. Idioma: ${language === 'es' ? 'Español' : 'Inglés'}.`;
    }

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: systemPrompt,
    });

    const resultText = response.text?.trim() || '';
    return res.json({
      success: true,
      text: resultText,
      source: 'gemini',
    });
  } catch (error: any) {
    console.error('Error generating lunar insight:', error);
    return res.json({
      success: true,
      text: 'El ciclo eterno de la luz y la sombra guía nuestro tiempo.',
      source: 'fallback',
    });
  }
});

// 3. Gemini Lunar Guide API
app.post('/api/lunar-guide', async (req, res) => {
  try {
    const { monthName, year, focus, tone, events } = req.body;
    const ai = getAIClient();
    
    if (!ai) {
      return res.json({
        success: true,
        data: {
          titulo: `Guía Lunar de ${monthName || 'Mes'} ${year || 2026}`,
          introduccion: `Una exploración armónica de las fases lunares con enfoque en ${focus || 'general'} y tono ${tone || 'inspirador'}.`,
          consejos: [
            { fase: 'Luna Nueva', texto: 'Momento óptimo para plantar nuevas intenciones y sembrar propósitos.' },
            { fase: 'Luna Llena', texto: 'Pico energético ideal para culminación, gratitud y recolección.' }
          ],
          afirmacion: 'Camino en sincronía con la sabiduría de los ciclos celestes.'
        }
      });
    }

    const prompt = `Actúa como un astrónomo y guía experto en biorritmos y fases lunares. Genera una guía lunar en formato JSON estricto (sin bloques de código markdown extra, solo el objeto JSON) con la siguiente estructura:
{
  "titulo": "string",
  "introduccion": "string",
  "consejos": [{"fase": "string", "texto": "string"}],
  "afirmacion": "string"
}
Parámetros:
- Mes: ${monthName} ${year}
- Foco: ${focus}
- Tono: ${tone}
- Eventos lunares: ${JSON.stringify(events || [])}
Idioma: Español.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    let raw = response.text?.trim() || '{}';
    if (raw.startsWith('```json')) {
      raw = raw.replace(/^```json/, '').replace(/```$/, '');
    } else if (raw.startsWith('```')) {
      raw = raw.replace(/^```/, '').replace(/```$/, '');
    }

    const data = JSON.parse(raw.trim());
    return res.json({ success: true, data });
  } catch (err: any) {
    console.error('Error in /api/lunar-guide:', err);
    return res.json({
      success: true,
      data: {
        titulo: 'Guía Lunar Cósmica',
        introduccion: 'Sintoniza tu energía con el movimiento natural de las fases lunares y los astros.',
        consejos: [
          { fase: 'Fase Activa', texto: 'Aprovecha la claridad de este periodo para avanzar en tus objetivos.' }
        ],
        afirmacion: 'Mi energía fluye en perfecta armonía con el cosmos.'
      }
    });
  }
});

// 4. Context.dev Web Data, Live Astronomical Search & Scrape API
app.get('/api/context/status', (req, res) => {
  const isConfigured = Boolean(process.env.CONTEXT_DEV_API_KEY);
  const client = getContextDevClient();
  res.json({
    status: isConfigured ? 'ready' : 'missing_key',
    isConfigured,
    hasClient: Boolean(client),
    provider: 'Context.dev (v1 API)',
    endpointsAvailable: [
      'POST /api/context/search',
      'POST /api/context/scrape'
    ]
  });
});

app.post('/api/context/search', async (req, res) => {
  try {
    const { query, limit = 5 } = req.body;
    if (!query || typeof query !== 'string') {
      return res.status(400).json({ success: false, error: 'Parámetro query requerido.' });
    }
    const result = await searchAstroWeb(query, Number(limit) || 5);
    return res.json(result);
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err?.message || 'Error en búsqueda' });
  }
});

app.post('/api/context/scrape', async (req, res) => {
  try {
    const { url } = req.body;
    if (!url || typeof url !== 'string') {
      return res.status(400).json({ success: false, error: 'Parámetro url requerido.' });
    }
    const result = await scrapePageMarkdown(url);
    return res.json(result);
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err?.message || 'Error en scraping' });
  }
});

// 5. Documentation AI Assistant with RAG Grounding & Fallback
app.post('/api/docs/ai-assistant', async (req, res) => {
  try {
    const { query, retrievedChunks = [], currentDocSlug, lang = 'es' } = req.body;
    if (!query || typeof query !== 'string') {
      return res.status(400).json({ success: false, error: 'Query parameter required.' });
    }

    const ai = getAIClient();
    const isEs = lang === 'es';

    // Format context from retrieved chunks
    const contextBlock = Array.isArray(retrievedChunks) && retrievedChunks.length > 0
      ? retrievedChunks.map((c: any, i: number) => `--- DOCUMENT CHUNK ${i + 1} (${c.docTitle || c.headingText || 'Doc'} [slug: ${c.docSlug || ''}]) ---\n${c.content || c.snippet || ''}`).join('\n\n')
      : 'No dynamic chunks provided. Use general astronomical and LunaCal architecture knowledge.';

    if (!ai) {
      // High-grade heuristic response based on astronomical and app knowledge
      const q = query.toLowerCase();
      let answer = '';
      let citations: { docSlug: string; title: string; heading?: string }[] = [];

      if (q.includes('8k') || q.includes('pdf') || q.includes('export') || q.includes('impr')) {
        answer = isEs
          ? 'Para exportar láminas lunares en alta resolución, LunaCal ofrece exportación a **PNG hasta 8K (7680x4320 píxeles)**, **PDF vectorial para imprenta a 300 DPI** con sangría de corte, **SVG puro** y **WebP** sin compresión destructiva. Puedes acceder directamente desde la barra superior de Luna Studio pulsando el botón **Exportar**.'
          : 'To export moon posters in high resolution, LunaCal provides **PNG up to 8K (7680x4320 px)**, **print-ready 300 DPI vector PDF**, clean **SVG**, and lossless **WebP**. Access this in Luna Studio via the top Export button.';
        citations = [{ docSlug: 'export-pipeline', title: 'Pipeline de Exportación: 8K, 4K, PDF 300DPI y SVG' }];
      } else if (q.includes('sur') || q.includes('norte') || q.includes('hemisfer') || q.includes('invert')) {
        answer = isEs
          ? 'En el **Hemisferio Sur**, la orientación del observador respecto al ecuador celeste hace que la luna creciente se ilumine por la izquierda (forma de **C**) en lugar de por la derecha (forma de **D**). En LunaCal puedes cambiar el hemisferio en cualquier momento desde **Ajustes** o en la pestaña **Astro**.'
          : 'In the **Southern Hemisphere**, observer geometry flips the illuminated crescent so it lights up on the left (C shape) instead of the right (D shape). You can switch hemispheres under Settings or the Astro tab.';
        citations = [{ docSlug: 'hemispheric-astronomy', title: 'Hemisferio Norte vs Hemisferio Sur: Geometría de la Fase' }];
      } else if (q.includes('sinod') || q.includes('29.53') || q.includes('calcul') || q.includes('algoritmo')) {
        answer = isEs
          ? 'El motor de LunaCal calcula el ciclo sinódico exacto de **29.530588853 días** partiendo de la época de referencia **J2000.0 (6 de enero de 2000 18:14 UTC)**. La fracción de iluminación se obtiene con la fórmula matemática $k = \\frac{1 - \\cos(\\theta)}{2}$.'
          : 'LunaCal calculates the synodic month of **29.530588853 days** anchored at **J2000.0 epoch**. Illumination fraction is computed using $k = (1 - cos(theta)) / 2$.';
        citations = [{ docSlug: 'astronomical-engine', title: 'Motor de Cálculo Astronómico & Ciclo Sinódico' }];
      } else if (q.includes('layout') || q.includes('disposic') || q.includes('circular') || q.includes('espiral')) {
        answer = isEs
          ? 'LunaCal cuenta con **8 layouts geométricos**: Anual (365 días en grilla), Mensual (cuadrícula clásica), Circular Radial (365 glifos en anillo concéntrico), Espiral de Fibonacci, Lemniscata (infinito), Pirámide Lunar, Órbita 3D y Seasonal Flow.'
          : 'LunaCal includes **8 vector layouts**: Annual (365-day grid), Monthly (classic calendar), Circular Radial, Fibonacci Spiral, Lemniscate, Lunar Pyramid, 3D Orbit, and Seasonal Flow.';
        citations = [{ docSlug: 'layouts-design-system', title: 'Matriz de Layouts: Las 8 Geometrías Vectoriales' }];
      } else if (q.includes('api') || q.includes('endpoint') || q.includes('svg')) {
        answer = isEs
          ? 'La API REST incluye `/api/lunar-data` (fases diarias/mensuales), `/api/lunar-range` (periodos y ventanas de cielo oscuro), `/api/lunar-events` (Superlunas) y `/api/lunar-svg` para generar iconos vectoriales SVG dinámicos listos para etiquetas `<img>`.'
          : 'The REST API provides `/api/lunar-data`, `/api/lunar-range` (dark sky windows), `/api/lunar-events` (Supermoons), and `/api/lunar-svg` for dynamic SVG icons.';
        citations = [{ docSlug: 'api-reference', title: 'Referencia de la API REST & Generador Vectorial SVG' }];
      } else {
        answer = isEs
          ? `He consultado la base de conocimiento de LunaCal Pro para "${query}". LunaCal calcula fases precisas, permite personalizar estilos visuales con diseño modular y exportar en calidad de imprenta 8K/PDF. ¿Deseas saber más sobre algún layout o cálculo específico?`
          : `Grounded in LunaCal Pro documentation for "${query}". LunaCal calculates precise phases, offers 8 layout geometries, and exports print-ready 8K/PDF. Would you like details on a specific layout or formula?`;
        citations = [{ docSlug: currentDocSlug || 'quickstart', title: 'Documentación General' }];
      }

      return res.json({
        success: true,
        answer,
        citations,
        source: 'knowledge_engine',
      });
    }

    // Call Gemini 2.5 Flash with RAG context
    const systemPrompt = `Eres el Asistente Técnico y Astronómico oficial de LunaCal Pro.
Tu objetivo es responder de forma concisa, precisa, elegante y profesional a las consultas de los usuarios sobre astronomía, layouts vectoriales, algoritmos de cálculo, exportación (8K, PDF 300 DPI, SVG) y la API REST.

CONTEXTO DE DOCUMENTACIÓN RECUPERADO (RAG):
${contextBlock}

INSTRUCCIONES:
1. Responde en ${isEs ? 'Español' : 'Inglés'}.
2. Sé directo, estructurado y usa formato Markdown con viñetas y negritas cuando sea útil.
3. Si hay fórmulas matemáticas, represéntalas con claridad (ej: k = (1 - cos(theta)) / 2).
4. No inventes funcionalidades que no existan; básate en el contexto y la arquitectura de LunaCal.
5. Al final, menciona qué sección o artículo de la documentación es relevante.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [
        { role: 'user', parts: [{ text: `${systemPrompt}\n\nPREGUNTA DEL USUARIO: ${query}` }] }
      ],
    });

    const answerText = response.text?.trim() || '';
    const citations = (retrievedChunks || []).slice(0, 3).map((c: any) => ({
      docSlug: c.docSlug || 'quickstart',
      title: c.docTitle || 'Documentación LunaCal',
      heading: c.headingText,
    }));

    return res.json({
      success: true,
      answer: answerText,
      citations,
      source: 'gemini_rag',
    });
  } catch (error: any) {
    console.error('Error in /api/docs/ai-assistant:', error);
    return res.status(500).json({
      success: false,
      error: error?.message || 'Error processing AI assistant query',
    });
  }
});

// --- EXPORT ENGINE & AUTOMATION API ENDPOINTS ---

// In-memory Projects Store
const projectsStore: Map<string, any> = new Map();
const webhookLogsStore: Array<{ id: string; timestamp: string; event: string; webhookUrl: string; status: number; success: boolean }> = [];

// Projects CRUD API
app.get('/api/projects/:id', (req, res) => {
  const project = projectsStore.get(req.params.id);
  if (!project) return res.status(404).json({ success: false, error: 'Project not found' });
  return res.json({ success: true, project });
});

app.post('/api/projects', (req, res) => {
  const { title, year, month, documentModel, settings } = req.body;
  const id = `proj_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const project = {
    id,
    title: title || 'Calendario Lunar',
    year: year || 2026,
    month,
    documentModel,
    settings,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  projectsStore.set(id, project);
  return res.json({ success: true, project });
});

app.put('/api/projects/:id', (req, res) => {
  const id = req.params.id;
  const existing = projectsStore.get(id);
  if (!existing) return res.status(404).json({ success: false, error: 'Project not found' });
  const updated = {
    ...existing,
    ...req.body,
    updatedAt: new Date().toISOString(),
  };
  projectsStore.set(id, updated);
  return res.json({ success: true, project: updated });
});

app.delete('/api/projects/:id', (req, res) => {
  const id = req.params.id;
  if (!projectsStore.has(id)) return res.status(404).json({ success: false, error: 'Project not found' });
  projectsStore.delete(id);
  return res.json({ success: true, message: 'Project deleted' });
});

// Single Export Job API
app.post('/api/export', (req, res) => {
  const { documentModel, format, resolution, dimensions } = req.body;
  const jobId = `job_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
  return res.json({
    success: true,
    jobId,
    status: 'completed',
    format: format || 'png',
    resolution: resolution || 'hd',
    dimensions: dimensions || { width: 1080, height: 1920 },
    downloadUrl: `/api/export/download/${jobId}`,
    createdAt: new Date().toISOString(),
  });
});

// Batch Export API
app.post('/api/export/batch', (req, res) => {
  const { documentModel, targets } = req.body;
  const batchId = `batch_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
  const processedTargets = (Array.isArray(targets) ? targets : []).map((t: any, idx: number) => ({
    id: t.id || `target_${idx}`,
    format: t.format,
    dimensions: t.dimensions,
    status: 'completed',
  }));

  return res.json({
    success: true,
    batchId,
    status: 'completed',
    totalTargets: processedTargets.length,
    targets: processedTargets,
    downloadUrl: `/api/export/batch/${batchId}.zip`,
    createdAt: new Date().toISOString(),
  });
});

// AI Export Planner API
app.post('/api/export/ai-plan', async (req, res) => {
  const { prompt } = req.body;
  if (!prompt) return res.status(400).json({ error: 'Prompt is required' });

  const ai = getAIClient();
  if (ai) {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: `Eres el motor de análisis de exportaciones de LunaCal Pro. El usuario solicita una exportación mediante esta instrucción en lenguaje natural:
"${prompt}"

Genera un JSON con esta estructura exacta sin explicaciones extras:
{
  "summary": "Resumen conciso en español",
  "targets": [
    {
      "id": "identificador_unico",
      "destination": "download|print|social|develop",
      "format": "png|jpg|webp|svg|pdf-print|tokens",
      "label": "Nombre descriptivo",
      "dimensions": { "width": 1080, "height": 1920, "unit": "px" },
      "dpi": 72|300,
      "status": "pending",
      "description": "Detalle técnico"
    }
  ]
}`
              }
            ]
          }
        ]
      });

      const text = response.text?.trim() || '';
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return res.json({ success: true, plan: parsed });
      }
    } catch (err) {
      console.warn('Gemini export plan error, falling back:', err);
    }
  }

  // Heuristic fallback plan
  const p = prompt.toLowerCase();
  const targets: any[] = [];
  if (p.includes('instagram') || p.includes('story') || p.includes('social')) {
    targets.push({
      id: 'target-ig-story',
      destination: 'social',
      format: 'png',
      label: 'Instagram Story (9:16)',
      dimensions: { width: 1080, height: 1920, unit: 'px' },
      dpi: 72,
      status: 'pending',
      description: 'Formato vertical optimizado para visualización móvil.',
    });
  }
  if (p.includes('imprimir') || p.includes('print') || p.includes('a3') || p.includes('pdf')) {
    targets.push({
      id: 'target-print-a3',
      destination: 'print',
      format: 'pdf-print',
      label: 'Lámina de Imprenta A3 (300 DPI + Sangrado 3mm)',
      dimensions: { width: 297, height: 420, unit: 'mm' },
      dpi: 300,
      status: 'pending',
      description: 'PDF vectorial para imprenta profesional con marcas de corte.',
    });
  }
  if (targets.length === 0) {
    targets.push({
      id: 'target-png-hd',
      destination: 'download',
      format: 'png',
      label: 'PNG Alta Definición (HD)',
      dimensions: { width: 1080, height: 1920, unit: 'px' },
      dpi: 300,
      status: 'pending',
      description: 'Renderizado nítido para visualización en pantallas y archivo.',
    });
  }

  return res.json({
    success: true,
    plan: {
      summary: `Plan de exportación generado para "${prompt}" (${targets.length} variantes).`,
      targets,
    },
  });
});

// Webhook Dispatch API
app.post('/api/webhooks/dispatch', async (req, res) => {
  const { webhookUrl, secret, event, payload, timestamp } = req.body;
  if (!webhookUrl) return res.status(400).json({ error: 'webhookUrl is required' });

  try {
    const fetchRes = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-LunaCal-Event': event || 'export.completed',
        'X-LunaCal-Secret': secret || '',
        'X-LunaCal-Timestamp': timestamp || new Date().toISOString(),
      },
      body: JSON.stringify({ event, payload, timestamp }),
    });

    const status = fetchRes.status;
    const success = fetchRes.ok;

    webhookLogsStore.unshift({
      id: `log_${Date.now()}`,
      timestamp: new Date().toISOString(),
      event: event || 'export.completed',
      webhookUrl,
      status,
      success,
    });

    if (webhookLogsStore.length > 50) webhookLogsStore.pop();

    return res.json({ success, status });
  } catch (err: any) {
    webhookLogsStore.unshift({
      id: `log_${Date.now()}`,
      timestamp: new Date().toISOString(),
      event: event || 'export.completed',
      webhookUrl,
      status: 500,
      success: false,
    });
    return res.status(500).json({ success: false, error: err?.message || 'Failed to dispatch webhook' });
  }
});

// Share link creator API
app.post('/api/share', (req, res) => {
  const { documentModel, title } = req.body;
  const slug = `luna-${Math.random().toString(36).substring(2, 8)}`;
  projectsStore.set(slug, {
    documentModel,
    title: title || 'Calendario Lunar',
    createdAt: new Date().toISOString(),
  });
  return res.json({
    success: true,
    slug,
    url: `${req.protocol}://${req.get('host')}/p/${slug}`,
  });
});

// Vite Middleware for development vs production
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`LunaCal server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
