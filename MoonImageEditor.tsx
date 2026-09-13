import React, { useState, useEffect, useRef, useCallback } from 'react';
import JSZip from 'jszip';
import { jsPDF } from 'jspdf';
import QRCode from 'qrcode';
import { BsSolidIcon } from './BootstrapIcons';
import { UserSettings } from '../types';

interface MoonImageEditorProps {
  userSettings?: UserSettings;
}

interface Adjustments {
  exposure: number;
  gamma: number;
  contrast: number;
  brightness: number;
  highlights: number;
  shadows: number;
  whites: number;
  blacks: number;
  temperature: number;
  tint: number;
  saturation: number;
  vibrance: number;
  clarity: number;
  sharpness: number;
  vignette: number;
  grain: number;
  fade: number;
  sepia: number;
  filterIntensity: number;
}

interface HSLChannel {
  name: string;
  hue: number;
  sat: number;
  lum: number;
  color: string;
}

interface CurvePoint {
  x: number;
  y: number;
}

interface HistoryItem {
  adjustments: Adjustments;
  curves: { activeChannel: string; rgb: CurvePoint[]; r: CurvePoint[]; g: CurvePoint[]; b: CurvePoint[] };
  hsl: { activeChannel: number; channels: HSLChannel[] };
  activePreset: number | null;
  rotation: number;
  flipH: boolean;
  flipV: boolean;
  label: string;
  time: string;
}

interface Preset {
  name: string;
  adj: Partial<Adjustments>;
}

const PRESETS: Preset[] = [
  { name: 'Original', adj: {} },
  { name: 'Cinematic', adj: { contrast: 20, saturation: -10, temperature: 10, shadows: 10, vignette: 30, fade: 10 } },
  { name: 'Chill', adj: { temperature: -15, saturation: -10, brightness: 5, shadows: 15, fade: 15 } },
  { name: 'Icy', adj: { temperature: -30, brightness: 10, contrast: 10, saturation: -20, highlights: 15 } },
  { name: 'Lit', adj: { exposure: 15, contrast: 15, saturation: 10, highlights: 10, whites: 20 } },
  { name: 'Clear', adj: { clarity: 30, contrast: 10, sharpness: 20, saturation: 5 } },
  { name: 'Foam', adj: { brightness: 20, contrast: -10, saturation: -15, temperature: -5, fade: 20 } },
  { name: 'Calming', adj: { saturation: -20, temperature: 5, brightness: 5, contrast: -10, fade: 10 } },
  { name: 'Lowkey', adj: { exposure: -20, contrast: 30, shadows: -20, blacks: -15, vignette: 40, saturation: -10 } },
  { name: 'Vintage', adj: { sepia: 40, contrast: 10, fade: 30, saturation: -15, temperature: 15, grain: 20 } },
  { name: 'Noir', adj: { saturation: -100, contrast: 30, clarity: 20, vignette: 25 } },
  { name: 'Sunset', adj: { temperature: 35, tint: 10, saturation: 20, highlights: 10, shadows: -10, vignette: 15 } },
  { name: 'Forest', adj: { temperature: -10, tint: 20, saturation: 15, shadows: 10, clarity: 15 } },
  { name: 'Dreamy', adj: { brightness: 15, contrast: -15, saturation: -10, fade: 25, highlights: 20, shadows: 15 } },
  { name: 'Sharp', adj: { clarity: 50, sharpness: 50, contrast: 20 } },
  { name: 'Fade', adj: { fade: 50, contrast: -10, saturation: -20, brightness: 5 } },
  { name: 'Warm', adj: { temperature: 30, saturation: 10, contrast: 5 } },
  { name: 'Cool', adj: { temperature: -25, tint: -5, saturation: 5, contrast: 5 } },
];

const INITIAL_ADJUSTMENTS: Adjustments = {
  exposure: 0,
  gamma: 0,
  contrast: 0,
  brightness: 0,
  highlights: 0,
  shadows: 0,
  whites: 0,
  blacks: 0,
  temperature: 0,
  tint: 0,
  saturation: 0,
  vibrance: 0,
  clarity: 0,
  sharpness: 0,
  vignette: 0,
  grain: 0,
  fade: 0,
  sepia: 0,
  filterIntensity: 100,
};

const INITIAL_HSL_CHANNELS: HSLChannel[] = [
  { name: 'Rojo', hue: 0, sat: 0, lum: 0, color: '#ff0000' },
  { name: 'Naranja', hue: 0, sat: 0, lum: 0, color: '#ff8800' },
  { name: 'Amarillo', hue: 0, sat: 0, lum: 0, color: '#ffff00' },
  { name: 'Verde', hue: 0, sat: 0, lum: 0, color: '#00cc00' },
  { name: 'Cian', hue: 0, sat: 0, lum: 0, color: '#00cccc' },
  { name: 'Azul', hue: 0, sat: 0, lum: 0, color: '#0044ff' },
  { name: 'Púrpura', hue: 0, sat: 0, lum: 0, color: '#8800ff' },
  { name: 'Magenta', hue: 0, sat: 0, lum: 0, color: '#ff00ff' },
];

function clamp(v: number): number {
  return Math.max(0, Math.min(255, v));
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;
  if (max === min) {
    h = s = 0;
  } else {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
        break;
      case g:
        h = ((b - r) / d + 2) / 6;
        break;
      case b:
        h = ((r - g) / d + 4) / 6;
        break;
    }
  }
  return [h, s, l];
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  let r: number, g: number, b: number;
  if (s === 0) {
    r = g = b = l;
  } else {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1 / 3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1 / 3);
  }
  return [r, g, b];
}

function interpolateCurve(points: CurvePoint[], x: number): number {
  if (points.length < 2) return x;
  if (x <= points[0].x) return points[0].y;
  if (x >= points[points.length - 1].x) return points[points.length - 1].y;
  for (let i = 0; i < points.length - 1; i++) {
    if (x >= points[i].x && x <= points[i + 1].x) {
      const t = (x - points[i].x) / (points[i + 1].x - points[i].x);
      const t2 = t * t * (3 - 2 * t);
      return points[i].y + (points[i + 1].y - points[i].y) * t2;
    }
  }
  return x;
}

function buildCurveLUT(points: CurvePoint[]): number[] {
  const lut = new Array(256);
  const sorted = [...points].sort((a, b) => a.x - b.x);
  for (let i = 0; i < 256; i++) {
    lut[i] = interpolateCurve(sorted, i);
  }
  return lut;
}

function formatBytes(b: number): string {
  if (!b) return '0 B';
  const u = ['B', 'KB', 'MB', 'GB'];
  let i = 0;
  while (b >= 1024 && i < u.length - 1) {
    b /= 1024;
    i++;
  }
  return b.toFixed(i ? 1 : 0) + ' ' + u[i];
}

export const MoonImageEditor: React.FC<MoonImageEditorProps> = ({ userSettings }) => {
  const [activeLeftTab, setActiveLeftTab] = useState<'basic' | 'presets' | 'hsl' | 'effects'>('basic');
  const [adjustments, setAdjustments] = useState<Adjustments>(INITIAL_ADJUSTMENTS);
  const [activePreset, setActivePreset] = useState<number | null>(0);
  const [hsl, setHsl] = useState<{ activeChannel: number; channels: HSLChannel[] }>({
    activeChannel: 0,
    channels: INITIAL_HSL_CHANNELS,
  });
  const [curves, setCurves] = useState<{
    activeChannel: 'rgb' | 'r' | 'g' | 'b';
    rgb: CurvePoint[];
    r: CurvePoint[];
    g: CurvePoint[];
    b: CurvePoint[];
  }>({
    activeChannel: 'rgb',
    rgb: [{ x: 0, y: 0 }, { x: 255, y: 255 }],
    r: [{ x: 0, y: 0 }, { x: 255, y: 255 }],
    g: [{ x: 0, y: 0 }, { x: 255, y: 255 }],
    b: [{ x: 0, y: 0 }, { x: 255, y: 255 }],
  });

  const [rotation, setRotation] = useState<number>(0);
  const [flipH, setFlipH] = useState<boolean>(false);
  const [flipV, setFlipV] = useState<boolean>(false);
  const [imageLoaded, setImageLoaded] = useState<boolean>(false);
  const [sourceFileName, setSourceFileName] = useState<string>('lunar-astrophotography');
  const [fileInfo, setFileInfo] = useState<string>('Sin imagen cargada');
  const [docDimensions, setDocDimensions] = useState<{ width: number; height: number }>({ width: 1200, height: 1200 });

  const [isExportOpen, setIsExportOpen] = useState<boolean>(false);
  const [exportSection, setExportSection] = useState<string>('png');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingText, setLoadingText] = useState<string>('Procesando...');
  const [toastMessage, setToastMessage] = useState<{ msg: string; type: 'info' | 'success' | 'warn' | 'error' } | null>(null);

  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);

  // References
  const mainCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const histCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const curvesCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const originalImageRef = useRef<HTMLImageElement | null>(null);
  const originalImageDataRef = useRef<ImageData | null>(null);
  const isDraggingCurveRef = useRef<boolean>(false);
  const dragPointIndexRef = useRef<number>(-1);

  const showToast = useCallback((msg: string, type: 'info' | 'success' | 'warn' | 'error' = 'info') => {
    setToastMessage({ msg, type });
    setTimeout(() => setToastMessage(null), 3800);
  }, []);

  const saveHistory = useCallback((label: string) => {
    const snap: HistoryItem = {
      adjustments: { ...adjustments },
      curves: JSON.parse(JSON.stringify(curves)),
      hsl: JSON.parse(JSON.stringify(hsl)),
      activePreset,
      rotation,
      flipH,
      flipV,
      label,
      time: new Date().toLocaleTimeString(),
    };
    setHistory((prev) => {
      const next = prev.slice(0, historyIndex + 1);
      next.push(snap);
      if (next.length > 50) next.shift();
      return next;
    });
    setHistoryIndex((prev) => Math.min(prev + 1, 49));
  }, [adjustments, curves, hsl, activePreset, rotation, flipH, flipV, historyIndex]);

  // Generate a procedural Lunar Moon placeholder if no image loaded
  const generateLunarSample = useCallback(() => {
    const w = 1000;
    const h = 1000;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Deep space background
    ctx.fillStyle = '#050505';
    ctx.fillRect(0, 0, w, h);

    // Subtle stars
    for (let i = 0; i < 200; i++) {
      const sx = Math.random() * w;
      const sy = Math.random() * h;
      const sr = Math.random() * 1.5 + 0.5;
      const op = Math.random() * 0.7 + 0.3;
      ctx.fillStyle = `rgba(255, 255, 255, ${op})`;
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }

    // Moon Glow
    const cx = w / 2;
    const cy = h / 2;
    const mr = 320;
    const glow = ctx.createRadialGradient(cx, cy, mr * 0.8, cx, cy, mr * 1.4);
    glow.addColorStop(0, 'rgba(255, 255, 255, 0.15)');
    glow.addColorStop(0.5, 'rgba(255, 0, 51, 0.04)');
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    // Moon Disc
    const moonGrad = ctx.createRadialGradient(cx - mr * 0.3, cy - mr * 0.3, 10, cx, cy, mr);
    moonGrad.addColorStop(0, '#f8f8f8');
    moonGrad.addColorStop(0.6, '#d0d0d8');
    moonGrad.addColorStop(0.9, '#888894');
    moonGrad.addColorStop(1, '#3a3a44');
    ctx.fillStyle = moonGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, mr, 0, Math.PI * 2);
    ctx.fill();

    // Lunar Maria (seas) & Craters procedural overlay
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, mr, 0, Math.PI * 2);
    ctx.clip();

    // Mare Tranquillitatis & Oceanus Procellarum
    const maria = [
      { x: cx - 100, y: cy - 60, rx: 110, ry: 90, op: 0.35 },
      { x: cx + 80, y: cy - 40, rx: 85, ry: 70, op: 0.3 },
      { x: cx - 50, y: cy + 90, rx: 120, ry: 80, op: 0.28 },
      { x: cx + 110, y: cy + 60, rx: 90, ry: 90, op: 0.32 },
      { x: cx - 130, y: cy + 20, rx: 80, ry: 100, op: 0.25 },
    ];
    maria.forEach((m) => {
      ctx.fillStyle = `rgba(30, 32, 40, ${m.op})`;
      ctx.beginPath();
      ctx.ellipse(m.x, m.y, m.rx, m.ry, 0.3, 0, Math.PI * 2);
      ctx.fill();
    });

    // Tycho crater rays
    const tychoX = cx + 50;
    const tychoY = cy + 180;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.lineWidth = 1.5;
    for (let a = 0; a < Math.PI * 2; a += 0.25) {
      ctx.beginPath();
      ctx.moveTo(tychoX, tychoY);
      ctx.lineTo(tychoX + Math.cos(a) * 280, tychoY + Math.sin(a) * 280);
      ctx.stroke();
    }
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(tychoX, tychoY, 14, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    // Load into image
    const img = new Image();
    img.onload = () => {
      originalImageRef.current = img;
      setDocDimensions({ width: w, height: h });
      setFileInfo(`Luna de Alta Resolución (Muestra) — ${w}×${h} px`);
      setImageLoaded(true);

      const mc = mainCanvasRef.current;
      if (mc) {
        mc.width = w;
        mc.height = h;
        const mctx = mc.getContext('2d', { willReadFrequently: true });
        if (mctx) {
          mctx.drawImage(img, 0, 0);
          originalImageDataRef.current = mctx.getImageData(0, 0, w, h);
          renderImage();
        }
      }
    };
    img.src = canvas.toDataURL('image/png');
  }, []);

  // Initialize Sample on mount
  useEffect(() => {
    generateLunarSample();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Render Image pipeline
  const renderImage = useCallback(() => {
    const mc = mainCanvasRef.current;
    if (!mc || !originalImageDataRef.current) return;
    const mctx = mc.getContext('2d', { willReadFrequently: true });
    if (!mctx) return;

    const w = mc.width;
    const h = mc.height;
    const src = originalImageDataRef.current;
    const dst = mctx.createImageData(w, h);
    const sd = src.data;
    const dd = dst.data;
    const adj = adjustments;

    const exposureMul = Math.pow(2, adj.exposure / 33);
    const gammaVal = adj.gamma === 0 ? 1 : adj.gamma > 0 ? 1 / (1 + adj.gamma / 50) : 1 + Math.abs(adj.gamma) / 50;
    const contF = adj.contrast === 0 ? 1 : (259 * (adj.contrast * 2.55 + 256)) / (255 * (259 - adj.contrast * 2.55));
    const brightAdd = adj.brightness * 2.55;
    const tempAdd = adj.temperature * 1.5;
    const tintAdd = adj.tint * 1.5;
    const satMul = 1 + adj.saturation / 100;
    const fadeVal = (adj.fade / 100) * 40;
    const sepiaVal = adj.sepia / 100;
    const grainVal = adj.grain / 100;

    const hslCh = hsl.channels;
    const curveLUT = {
      r: buildCurveLUT(curves.r),
      g: buildCurveLUT(curves.g),
      b: buildCurveLUT(curves.b),
      rgb: buildCurveLUT(curves.rgb),
    };

    let needsHSL = false;
    for (let c = 0; c < hslCh.length; c++) {
      if (hslCh[c].hue !== 0 || hslCh[c].sat !== 0 || hslCh[c].lum !== 0) {
        needsHSL = true;
        break;
      }
    }

    for (let i = 0; i < sd.length; i += 4) {
      let r = sd[i];
      let g = sd[i + 1];
      let b = sd[i + 2];

      if (adj.exposure !== 0) {
        r *= exposureMul;
        g *= exposureMul;
        b *= exposureMul;
      }
      if (adj.temperature !== 0) {
        r += tempAdd;
        b -= tempAdd;
      }
      if (adj.tint !== 0) g += tintAdd;
      if (adj.brightness !== 0) {
        r += brightAdd;
        g += brightAdd;
        b += brightAdd;
      }
      if (adj.contrast !== 0) {
        r = contF * (r - 128) + 128;
        g = contF * (g - 128) + 128;
        b = contF * (b - 128) + 128;
      }

      const lum = r * 0.299 + g * 0.587 + b * 0.114;
      if (adj.highlights !== 0 || adj.shadows !== 0) {
        const hm = Math.max(0, (lum - 128) / 127);
        const sm = Math.max(0, (128 - lum) / 128);
        const ha = adj.highlights * hm * 0.8;
        const sa = adj.shadows * sm * 0.8;
        r += ha + sa;
        g += ha + sa;
        b += ha + sa;
      }
      if (adj.whites !== 0) {
        const wm = Math.max(0, (lum - 192) / 63);
        const wa = adj.whites * wm * 0.6;
        r += wa;
        g += wa;
        b += wa;
      }
      if (adj.blacks !== 0) {
        const bm = Math.max(0, (64 - lum) / 64);
        const ba = adj.blacks * bm * 0.6;
        r += ba;
        g += ba;
        b += ba;
      }
      if (adj.gamma !== 0) {
        r = 255 * Math.pow(Math.max(0, r) / 255, gammaVal);
        g = 255 * Math.pow(Math.max(0, g) / 255, gammaVal);
        b = 255 * Math.pow(Math.max(0, b) / 255, gammaVal);
      }

      if (needsHSL) {
        let [hh, ss, ll] = rgbToHsl(clamp(r), clamp(g), clamp(b));
        const hueDeg = hh * 360;
        for (let c = 0; c < hslCh.length; c++) {
          const ch = hslCh[c];
          const chHue = [0, 30, 60, 120, 180, 220, 270, 300][c];
          let diff = Math.abs(hueDeg - chHue);
          if (diff > 180) diff = 360 - diff;
          const influence = Math.max(0, 1 - diff / 50);
          if (influence > 0) {
            hh += (ch.hue / 100) * 0.1 * influence;
            ss += (ch.sat / 100) * influence * (1 - ss);
            ll += (ch.lum / 100) * 0.3 * influence;
          }
        }
        hh = ((hh % 1) + 1) % 1;
        ss = Math.max(0, Math.min(1, ss));
        ll = Math.max(0, Math.min(1, ll));
        [r, g, b] = hslToRgb(hh, ss, ll);
        r *= 255;
        g *= 255;
        b *= 255;
      }

      if (adj.saturation !== 0 || adj.vibrance !== 0) {
        const gray = r * 0.299 + g * 0.587 + b * 0.114;
        let satFactor = satMul;
        if (adj.vibrance !== 0) {
          const maxC = Math.max(r, g, b);
          const minC = Math.min(r, g, b);
          const curSat = maxC === 0 ? 0 : (maxC - minC) / maxC;
          satFactor *= 1 + (1 - curSat) * (adj.vibrance / 100);
        }
        r = gray + (r - gray) * satFactor;
        g = gray + (g - gray) * satFactor;
        b = gray + (b - gray) * satFactor;
      }

      if (sepiaVal > 0) {
        const sr = r * 0.393 + g * 0.769 + b * 0.189;
        const sg = r * 0.349 + g * 0.686 + b * 0.168;
        const sb = r * 0.272 + g * 0.534 + b * 0.131;
        r += (sr - r) * sepiaVal;
        g += (sg - g) * sepiaVal;
        b += (sb - b) * sepiaVal;
      }

      if (fadeVal > 0) {
        r += (128 - r) * (fadeVal / 128) * 0.5;
        g += (128 - g) * (fadeVal / 128) * 0.5;
        b += (128 - b) * (fadeVal / 128) * 0.5;
      }

      r = curveLUT.rgb[Math.floor(Math.max(0, Math.min(255, r)))];
      r = curveLUT.r[Math.floor(Math.max(0, Math.min(255, r)))];
      g = curveLUT.g[Math.floor(Math.max(0, Math.min(255, g)))];
      b = curveLUT.b[Math.floor(Math.max(0, Math.min(255, b)))];

      if (grainVal > 0) {
        const n = (Math.random() - 0.5) * grainVal * 80;
        r += n;
        g += n;
        b += n;
      }

      dd[i] = clamp(r);
      dd[i + 1] = clamp(g);
      dd[i + 2] = clamp(b);
      dd[i + 3] = sd[i + 3];
    }

    mctx.putImageData(dst, 0, 0);

    if (adj.vignette !== 0) {
      const cx = w / 2;
      const cy = h / 2;
      const maxR = Math.sqrt(cx * cx + cy * cy);
      const vS = Math.abs(adj.vignette) / 100;
      const grad = mctx.createRadialGradient(cx, cy, maxR * 0.3, cx, cy, maxR);
      if (adj.vignette > 0) {
        grad.addColorStop(0, 'rgba(0,0,0,0)');
        grad.addColorStop(1, `rgba(0,0,0,${vS * 0.8})`);
      } else {
        grad.addColorStop(0, 'rgba(255,255,255,0)');
        grad.addColorStop(1, `rgba(255,255,255,${vS * 0.5})`);
      }
      mctx.fillStyle = grad;
      mctx.fillRect(0, 0, w, h);
    }

    // Update histogram
    updateHistogram(dst);
    drawCurves();
  }, [adjustments, hsl, curves]);

  useEffect(() => {
    if (imageLoaded) {
      renderImage();
    }
  }, [adjustments, hsl, curves, imageLoaded, renderImage]);

  // Histogram rendering
  const updateHistogram = (imageData: ImageData) => {
    const hc = histCanvasRef.current;
    if (!hc) return;
    const hctx = hc.getContext('2d');
    if (!hctx) return;

    const data = imageData.data;
    const rH = new Array(256).fill(0);
    const gH = new Array(256).fill(0);
    const bH = new Array(256).fill(0);
    const lH = new Array(256).fill(0);

    for (let i = 0; i < data.length; i += 16) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      rH[r]++;
      gH[g]++;
      bH[b]++;
      lH[Math.round(r * 0.299 + g * 0.587 + b * 0.114)]++;
    }

    const w = hc.width;
    const h = hc.height;
    hctx.clearRect(0, 0, w, h);
    hctx.fillStyle = '#080808';
    hctx.fillRect(0, 0, w, h);

    const maxVal = Math.max(...lH) * 0.8 || 1;

    const drawCh = (hist: number[], color: string) => {
      hctx.fillStyle = color;
      for (let i = 0; i < 256; i++) {
        const bh = (hist[i] / maxVal) * h;
        const x = (i / 255) * w;
        hctx.fillRect(x, h - bh, Math.ceil(w / 256), bh);
      }
    };

    hctx.globalCompositeOperation = 'screen';
    drawCh(rH, 'rgba(255,50,50,0.5)');
    drawCh(gH, 'rgba(50,255,50,0.5)');
    drawCh(bH, 'rgba(50,100,255,0.5)');
    hctx.globalCompositeOperation = 'source-over';
    drawCh(lH, 'rgba(255,255,255,0.18)');
  };

  // Curves rendering
  const drawCurves = () => {
    const cc = curvesCanvasRef.current;
    if (!cc) return;
    const cctx = cc.getContext('2d');
    if (!cctx) return;

    const w = cc.width;
    const h = cc.height;
    const ch = curves.activeChannel;

    cctx.clearRect(0, 0, w, h);
    cctx.fillStyle = '#080808';
    cctx.fillRect(0, 0, w, h);

    // Grid
    cctx.strokeStyle = '#1f1f1f';
    cctx.lineWidth = 0.5;
    for (let i = 1; i < 4; i++) {
      const p = (i / 4) * w;
      cctx.beginPath();
      cctx.moveTo(p, 0);
      cctx.lineTo(p, h);
      cctx.stroke();
      const py = (i / 4) * h;
      cctx.beginPath();
      cctx.moveTo(0, py);
      cctx.lineTo(w, py);
      cctx.stroke();
    }

    // Diagonal
    cctx.strokeStyle = '#2a2a2a';
    cctx.beginPath();
    cctx.moveTo(0, h);
    cctx.lineTo(w, 0);
    cctx.stroke();

    const drawCurveLine = (pts: CurvePoint[], color: string, lineWidth: number) => {
      const lut = buildCurveLUT(pts);
      cctx.beginPath();
      cctx.strokeStyle = color;
      cctx.lineWidth = lineWidth;
      for (let x = 0; x < 256; x++) {
        const px = (x / 255) * w;
        const py = h - (lut[x] / 255) * h;
        if (x === 0) cctx.moveTo(px, py);
        else cctx.lineTo(px, py);
      }
      cctx.stroke();
    };

    if (ch === 'rgb') {
      drawCurveLine(curves.r, 'rgba(255,60,60,0.3)', 1);
      drawCurveLine(curves.g, 'rgba(60,200,60,0.3)', 1);
      drawCurveLine(curves.b, 'rgba(60,120,255,0.3)', 1);
    }

    const activeColor = ch === 'rgb' ? '#ffffff' : ch === 'r' ? '#ff4444' : ch === 'g' ? '#44cc44' : '#4488ff';
    drawCurveLine(curves[ch], activeColor, 2);

    const pts = curves[ch];
    pts.forEach((p) => {
      const px = (p.x / 255) * w;
      const py = h - (p.y / 255) * h;
      cctx.beginPath();
      cctx.arc(px, py, 4, 0, Math.PI * 2);
      cctx.fillStyle = activeColor;
      cctx.fill();
      cctx.strokeStyle = '#ffffff';
      cctx.lineWidth = 1;
      cctx.stroke();
    });
  };

  // Curve interaction handlers
  const handleCurveMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const cc = curvesCanvasRef.current;
    if (!cc) return;
    const rect = cc.getBoundingClientRect();
    const mx = ((e.clientX - rect.left) / rect.width) * 255;
    const my = 255 - ((e.clientY - rect.top) / rect.height) * 255;
    const ch = curves.activeChannel;
    const pts = curves[ch];

    for (let i = 0; i < pts.length; i++) {
      if (Math.abs(pts[i].x - mx) < 14 && Math.abs(pts[i].y - my) < 14) {
        dragPointIndexRef.current = i;
        isDraggingCurveRef.current = true;
        return;
      }
    }

    const newPt = { x: Math.max(0, Math.min(255, mx)), y: Math.max(0, Math.min(255, my)) };
    const nextPts = [...pts, newPt].sort((a, b) => a.x - b.x);
    setCurves((prev) => ({ ...prev, [ch]: nextPts }));
    dragPointIndexRef.current = nextPts.indexOf(newPt);
    isDraggingCurveRef.current = true;
  };

  const handleCurveMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDraggingCurveRef.current) return;
    const cc = curvesCanvasRef.current;
    if (!cc) return;
    const rect = cc.getBoundingClientRect();
    const mx = Math.max(0, Math.min(255, ((e.clientX - rect.left) / rect.width) * 255));
    const my = Math.max(0, Math.min(255, 255 - ((e.clientY - rect.top) / rect.height) * 255));
    const ch = curves.activeChannel;
    const pts = [...curves[ch]];
    const idx = dragPointIndexRef.current;

    if (idx === 0 || idx === pts.length - 1) {
      pts[idx].y = my;
    } else {
      pts[idx].x = mx;
      pts[idx].y = my;
      pts.sort((a, b) => a.x - b.x);
    }
    setCurves((prev) => ({ ...prev, [ch]: pts }));
  };

  const handleCurveMouseUp = () => {
    if (isDraggingCurveRef.current) {
      isDraggingCurveRef.current = false;
      saveHistory(`Curva ${curves.activeChannel.toUpperCase()}`);
    }
  };

  const handleCurveDoubleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const cc = curvesCanvasRef.current;
    if (!cc) return;
    const rect = cc.getBoundingClientRect();
    const mx = ((e.clientX - rect.left) / rect.width) * 255;
    const my = 255 - ((e.clientY - rect.top) / rect.height) * 255;
    const ch = curves.activeChannel;
    const pts = [...curves[ch]];

    let closest = -1;
    let minDist = Infinity;
    pts.forEach((p, i) => {
      if (i === 0 || i === pts.length - 1) return;
      const d = Math.sqrt((p.x - mx) ** 2 + (p.y - my) ** 2);
      if (d < minDist) {
        minDist = d;
        closest = i;
      }
    });

    if (closest > 0 && minDist < 25) {
      pts.splice(closest, 1);
      setCurves((prev) => ({ ...prev, [ch]: pts }));
      saveHistory('Punto de Curva eliminado');
    }
  };

  // Image Upload handler
  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) loadFile(file);
  };

  const loadFile = (file: File) => {
    setIsLoading(true);
    setLoadingText('Cargando imagen...');
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        originalImageRef.current = img;
        setSourceFileName(file.name.replace(/\.[^.]+$/, ''));
        setDocDimensions({ width: img.width, height: img.height });
        setFileInfo(`${file.name} — ${img.width}×${img.height} — ${(file.size / 1024).toFixed(1)} KB`);
        setRotation(0);
        setFlipH(false);
        setFlipV(false);
        setImageLoaded(true);

        const mc = mainCanvasRef.current;
        if (mc) {
          mc.width = img.width;
          mc.height = img.height;
          const mctx = mc.getContext('2d', { willReadFrequently: true });
          if (mctx) {
            mctx.drawImage(img, 0, 0);
            originalImageDataRef.current = mctx.getImageData(0, 0, img.width, img.height);
            renderImage();
          }
        }
        saveHistory('Cargar imagen');
        setIsLoading(false);
        showToast('Imagen cargada con éxito', 'success');
      };
      img.onerror = () => {
        setIsLoading(false);
        showToast('Error al procesar la imagen', 'error');
      };
      img.src = ev.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  // Preset Applier
  const applyPreset = (index: number) => {
    setActivePreset(index);
    const p = PRESETS[index];
    const intensity = adjustments.filterIntensity / 100;
    const nextAdj: Adjustments = { ...INITIAL_ADJUSTMENTS, filterIntensity: adjustments.filterIntensity };
    Object.keys(INITIAL_ADJUSTMENTS).forEach((k) => {
      const key = k as keyof Adjustments;
      if (key === 'filterIntensity') return;
      if (p.adj[key] !== undefined) {
        nextAdj[key] = Math.round((p.adj[key] || 0) * intensity);
      }
    });
    setAdjustments(nextAdj);
    saveHistory(`Filtro: ${p.name}`);
    showToast(`Filtro ${p.name} aplicado`, 'info');
  };

  // Reset All
  const handleReset = () => {
    setAdjustments(INITIAL_ADJUSTMENTS);
    setActivePreset(0);
    setCurves({
      activeChannel: 'rgb',
      rgb: [{ x: 0, y: 0 }, { x: 255, y: 255 }],
      r: [{ x: 0, y: 0 }, { x: 255, y: 255 }],
      g: [{ x: 0, y: 0 }, { x: 255, y: 255 }],
      b: [{ x: 0, y: 0 }, { x: 255, y: 255 }],
    });
    setHsl({
      activeChannel: 0,
      channels: INITIAL_HSL_CHANNELS,
    });
    setRotation(0);
    setFlipH(false);
    setFlipV(false);
    saveHistory('Restablecer todo');
    showToast('Ajustes restablecidos al estado neutro', 'info');
  };

  // Undo / Redo
  const handleUndo = () => {
    if (historyIndex <= 0) return;
    const target = history[historyIndex - 1];
    setAdjustments(target.adjustments);
    setCurves(JSON.parse(JSON.stringify(target.curves)));
    setHsl(JSON.parse(JSON.stringify(target.hsl)));
    setActivePreset(target.activePreset);
    setRotation(target.rotation);
    setFlipH(target.flipH);
    setFlipV(target.flipV);
    setHistoryIndex(historyIndex - 1);
  };

  const handleRedo = () => {
    if (historyIndex >= history.length - 1) return;
    const target = history[historyIndex + 1];
    setAdjustments(target.adjustments);
    setCurves(JSON.parse(JSON.stringify(target.curves)));
    setHsl(JSON.parse(JSON.stringify(target.hsl)));
    setActivePreset(target.activePreset);
    setRotation(target.rotation);
    setFlipH(target.flipH);
    setFlipV(target.flipV);
    setHistoryIndex(historyIndex + 1);
  };

  // Transformation helpers
  const handleRotate = (deg: number) => {
    setRotation((prev) => (prev + deg + 360) % 360);
    saveHistory(`Rotar ${deg}°`);
  };

  const handleFlip = (dir: 'h' | 'v') => {
    if (dir === 'h') setFlipH((prev) => !prev);
    else setFlipV((prev) => !prev);
    saveHistory(`Voltear ${dir === 'h' ? 'horizontal' : 'vertical'}`);
  };

  // Helper for Export Engine
  const renderTransformedCanvas = async (opts: { scale?: number; background?: string | null } = {}) => {
    const mc = mainCanvasRef.current;
    if (!mc) throw new Error('Canvas no disponible');

    const scale = opts.scale || 1;
    const isRotated = rotation === 90 || rotation === 270;
    const srcW = mc.width;
    const srcH = mc.height;
    const targetW = Math.round((isRotated ? srcH : srcW) * scale);
    const targetH = Math.round((isRotated ? srcW : srcH) * scale);

    const c = document.createElement('canvas');
    c.width = targetW;
    c.height = targetH;
    const ctx = c.getContext('2d');
    if (!ctx) throw new Error('Contexto 2D no disponible');

    if (opts.background && opts.background !== 'transparent') {
      ctx.fillStyle = opts.background;
      ctx.fillRect(0, 0, targetW, targetH);
    }

    ctx.save();
    ctx.scale(targetW / (isRotated ? srcH : srcW), targetH / (isRotated ? srcW : srcH));
    if (isRotated) {
      ctx.translate(srcH / 2, srcW / 2);
    } else {
      ctx.translate(srcW / 2, srcH / 2);
    }
    ctx.rotate((rotation * Math.PI) / 180);
    if (flipH) ctx.scale(-1, 1);
    if (flipV) ctx.scale(1, -1);
    ctx.translate(-srcW / 2, -srcH / 2);
    ctx.drawImage(mc, 0, 0);
    ctx.restore();

    return c;
  };

  const downloadBlob = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 6000);
  };

  // Export handlers
  const handleExportRaster = async (format: 'png' | 'jpg' | 'webp', scale = 1, quality = 0.92) => {
    setIsLoading(true);
    setLoadingText(`Exportando ${format.toUpperCase()}...`);
    try {
      const mime = format === 'jpg' ? 'image/jpeg' : format === 'webp' ? 'image/webp' : 'image/png';
      const c = await renderTransformedCanvas({ scale, background: format === 'jpg' ? '#ffffff' : null });
      c.toBlob(
        (blob) => {
          if (blob) {
            downloadBlob(blob, `${sourceFileName}-${scale}x.${format}`);
            showToast(`${format.toUpperCase()} exportado (${formatBytes(blob.size)})`, 'success');
          }
          setIsLoading(false);
        },
        mime,
        quality
      );
    } catch (err: any) {
      setIsLoading(false);
      showToast(err?.message || 'Error en exportación', 'error');
    }
  };

  const handleExportPDF = async (isPrint = false) => {
    setIsLoading(true);
    setLoadingText('Generando PDF...');
    try {
      const c = await renderTransformedCanvas({ scale: 1.5, background: '#ffffff' });
      const dataUrl = c.toDataURL('image/jpeg', 0.95);
      const isLandscape = c.width > c.height;
      const pdf = new jsPDF({
        orientation: isLandscape ? 'landscape' : 'portrait',
        unit: 'mm',
        format: isPrint ? 'a4' : [c.width * 0.264583, c.height * 0.264583],
      });
      const pageW = pdf.internal.pageSize.getWidth();
      const pageH = pdf.internal.pageSize.getHeight();
      const bleed = isPrint ? 3 : 0;
      pdf.addImage(dataUrl, 'JPEG', bleed, bleed, pageW - bleed * 2, pageH - bleed * 2, '', 'FAST');

      if (isPrint) {
        pdf.setDrawColor(0);
        pdf.setLineWidth(0.25);
        const m = bleed + 2;
        [
          [m, m, 10, 0],
          [pageW - m, m, -10, 0],
          [m, pageH - m, 10, 0],
          [pageW - m, pageH - m, -10, 0],
          [m, m, 0, 10],
          [pageW - m, m, 0, 10],
          [m, pageH - m, 0, -10],
          [pageW - m, pageH - m, 0, -10],
        ].forEach(([x, y, dx, dy]) => {
          pdf.line(x, y, x + dx, y + dy);
        });
      }

      pdf.save(`${sourceFileName}${isPrint ? '-print' : ''}.pdf`);
      showToast('PDF generado con éxito', 'success');
    } catch (err: any) {
      showToast(err?.message || 'Error en PDF', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleExportSVG = async () => {
    setIsLoading(true);
    setLoadingText('Generando SVG...');
    try {
      const c = await renderTransformedCanvas({ scale: 1 });
      const dataUrl = c.toDataURL('image/png', 0.92);
      const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${c.width}" height="${c.height}" viewBox="0 0 ${c.width} ${c.height}">
  <metadata>
    <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#" xmlns:dc="http://purl.org/dc/elements/1.1/">
      <rdf:Description dc:title="MoonImage Editor Export" dc:created="${new Date().toISOString()}" dc:format="image/svg+xml"/>
    </rdf:RDF>
  </metadata>
  <image x="0" y="0" width="${c.width}" height="${c.height}" href="${dataUrl}" preserveAspectRatio="xMidYMid meet"/>
</svg>`;
      const blob = new Blob([svg], { type: 'image/svg+xml' });
      downloadBlob(blob, `${sourceFileName}.svg`);
      showToast('SVG generado con éxito', 'success');
    } catch (err: any) {
      showToast(err?.message || 'Error en SVG', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleExportJSON = () => {
    const docModel = {
      version: '1.0.0',
      generator: 'MoonImage Editor',
      generatedAt: new Date().toISOString(),
      source: { name: sourceFileName, dimensions: docDimensions },
      transform: { rotation, flipH, flipV },
      adjustments,
      curves,
      hsl,
      preset: activePreset !== null ? PRESETS[activePreset]?.name : null,
    };
    const blob = new Blob([JSON.stringify(docModel, null, 2)], { type: 'application/json' });
    downloadBlob(blob, `${sourceFileName}-doc.json`);
    showToast('Modelo JSON descargado', 'success');
  };

  const handleExportZIPBundle = async () => {
    setIsLoading(true);
    setLoadingText('Empaquetando recursos en ZIP...');
    try {
      const zip = new JSZip();
      const c = await renderTransformedCanvas({ scale: 1 });
      const pngBlob = await new Promise<Blob>((res) => c.toBlob((b) => res(b!), 'image/png'));
      const jpgBlob = await new Promise<Blob>((res) => c.toBlob((b) => res(b!), 'image/jpeg', 0.92));

      const exportsFolder = zip.folder('exports');
      exportsFolder?.file(`${sourceFileName}.png`, pngBlob);
      exportsFolder?.file(`${sourceFileName}.jpg`, jpgBlob);

      const codeFolder = zip.folder('code');
      codeFolder?.file(
        'MoonImageComponent.jsx',
        `import React from 'react';
export default function MoonImage() {
  return <img src="./exports/${sourceFileName}.png" alt="${sourceFileName}" style={{ maxWidth: '100%' }} />;
}`
      );

      const dataFolder = zip.folder('data');
      dataFolder?.file(
        'document.json',
        JSON.stringify({ adjustments, curves, hsl, rotation, flipH, flipV }, null, 2)
      );

      zip.file(
        'README.md',
        `# ${sourceFileName}\nExportado desde MoonImage Editor Engine.\n- /exports: PNG, JPG\n- /code: Componente React\n- /data: Document Model JSON`
      );

      const zipBlob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE' });
      downloadBlob(zipBlob, `${sourceFileName}-bundle.zip`);
      showToast('Paquete ZIP generado', 'success');
    } catch (err: any) {
      showToast(err?.message || 'Error al generar ZIP', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full min-h-[calc(100vh-110px)] bg-[#050505] text-[#ffffff] font-['Geist',_'Montserrat',_'Inter',_sans-serif] flex flex-col relative overflow-hidden rounded-2xl border border-[#1a1a1a] shadow-2xl">
      {/* Toast Notification */}
      {toastMessage && (
        <div
          className={`fixed top-20 right-5 z-50 px-4 py-2.5 rounded-xl border backdrop-blur-xl flex items-center space-x-2 text-xs font-medium shadow-2xl animate-in fade-in slide-in-from-right-4 duration-200 ${
            toastMessage.type === 'success'
              ? 'bg-[#22c55e]/15 border-[#22c55e]/40 text-[#22c55e]'
              : toastMessage.type === 'error'
              ? 'bg-[#ef4444]/15 border-[#ef4444]/40 text-[#ef4444]'
              : toastMessage.type === 'warn'
              ? 'bg-[#f59e0b]/15 border-[#f59e0b]/40 text-[#f59e0b]'
              : 'bg-[#ff0033]/15 border-[#ff0033]/40 text-white'
          }`}
        >
          <span className="w-2 h-2 rounded-full bg-current" />
          <span>{toastMessage.msg}</span>
        </div>
      )}

      {/* Loading Overlay */}
      {isLoading && (
        <div className="absolute inset-0 bg-black/80 backdrop-blur-sm z-50 flex flex-col items-center justify-center space-y-3 animate-in fade-in duration-150">
          <div className="w-8 h-8 rounded-full border-2 border-[#1f1f1f] border-t-[#ff0033] animate-spin" />
          <div className="text-xs font-mono text-[#a0a0a0] tracking-wider">{loadingText}</div>
        </div>
      )}

      {/* TOPBAR */}
      <header className="h-14 bg-[#0a0a0a] border-b border-[#1f1f1f] px-3 sm:px-5 flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2">
            <span className="w-2 h-2 rounded-full bg-[#ff0033] shadow-[0_0_8px_#ff0033]" />
            <span className="font-bold text-sm tracking-wide text-white">MoonImage</span>
            <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-white/10 text-white/80 font-bold border border-white/10">
              PRO EDITOR
            </span>
          </div>
          <span className="hidden md:inline-block text-[11px] font-mono text-[#666666] truncate max-w-[280px]">
            {fileInfo}
          </span>
        </div>

        <div className="flex items-center space-x-2">
          <label className="flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-[#111111] hover:bg-[#1a1a1a] border border-[#222222] text-xs font-medium text-[#a0a0a0] hover:text-white transition cursor-pointer min-h-[44px]">
            <BsSolidIcon name="bi-upload" size={13} color="#ffffff" />
            <span className="hidden sm:inline">Importar</span>
            <input type="file" accept="image/*" className="hidden" onChange={handleFileInput} />
          </label>

          <button
            onClick={generateLunarSample}
            title="Cargar Muestra Lunar Procedural"
            className="flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-[#111111] hover:bg-[#1a1a1a] border border-[#222222] text-xs font-medium text-[#a0a0a0] hover:text-white transition cursor-pointer min-h-[44px]"
          >
            <BsSolidIcon name="bi-moon-stars-fill" size={13} color="#ffffff" />
            <span className="hidden sm:inline">Muestra</span>
          </button>

          <button
            onClick={handleReset}
            className="px-3 py-2 rounded-xl bg-[#111111] hover:bg-[#1a1a1a] border border-[#222222] text-xs font-medium text-[#a0a0a0] hover:text-white transition cursor-pointer min-h-[44px]"
          >
            Restablecer
          </button>

          <button
            onClick={() => setIsExportOpen(true)}
            className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-[#ff0033] hover:bg-[#cc0029] text-white font-bold text-xs transition shadow-[0_0_15px_rgba(255,0,51,0.3)] cursor-pointer min-h-[44px]"
          >
            <BsSolidIcon name="bi-download" size={13} color="#ffffff" />
            <span>Export Center</span>
          </button>
        </div>
      </header>

      {/* WORKSPACE AREA */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden relative">
        {/* LEFT PANEL: Adjustments, Presets, HSL, Effects */}
        <aside className="w-full lg:w-72 bg-[#0a0a0a] border-b lg:border-b-0 lg:border-r border-[#1f1f1f] flex flex-col shrink-0 max-h-[38vh] lg:max-h-full overflow-hidden">
          {/* Tabs */}
          <div className="flex border-b border-[#1f1f1f] shrink-0 bg-[#080808]">
            {(['basic', 'presets', 'hsl', 'effects'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveLeftTab(tab)}
                className={`flex-1 py-3 text-center text-[10px] font-mono uppercase tracking-wider transition-all cursor-pointer min-h-[44px] flex items-center justify-center ${
                  activeLeftTab === tab
                    ? 'text-[#ff0033] border-b-2 border-[#ff0033] font-bold bg-[#ff0033]/5'
                    : 'text-[#666666] hover:text-[#a0a0a0] hover:bg-[#111111]'
                }`}
              >
                {tab === 'basic' ? 'Básico' : tab === 'presets' ? 'Filtros' : tab === 'hsl' ? 'HSL' : 'Efectos'}
              </button>
            ))}
          </div>

          {/* Tab Contents */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 momentum-scroll text-xs">
            {activeLeftTab === 'basic' && (
              <div className="space-y-4">
                {/* LUZ */}
                <div className="space-y-2">
                  <div className="text-[9px] font-mono uppercase tracking-widest text-[#666666] border-b border-[#1f1f1f] pb-1">
                    Luz & Tono
                  </div>
                  {[
                    { key: 'exposure', label: 'Exposición', min: -100, max: 100 },
                    { key: 'gamma', label: 'Gamma', min: -100, max: 100 },
                    { key: 'contrast', label: 'Contraste', min: -100, max: 100 },
                    { key: 'brightness', label: 'Brillo', min: -100, max: 100 },
                    { key: 'highlights', label: 'Realces', min: -100, max: 100 },
                    { key: 'shadows', label: 'Sombras', min: -100, max: 100 },
                    { key: 'whites', label: 'Blancos', min: -100, max: 100 },
                    { key: 'blacks', label: 'Negros', min: -100, max: 100 },
                  ].map(({ key, label, min, max }) => {
                    const val = adjustments[key as keyof Adjustments];
                    return (
                      <div key={key} className="flex items-center space-x-2">
                        <span className="w-20 text-[#a0a0a0] text-[11px] truncate">{label}</span>
                        <input
                          type="range"
                          min={min}
                          max={max}
                          value={val}
                          onChange={(e) =>
                            setAdjustments((prev) => ({ ...prev, [key]: parseInt(e.target.value) || 0 }))
                          }
                          className="flex-1 h-1.5 bg-[#1f1f1f] rounded-lg appearance-none cursor-pointer accent-[#ff0033]"
                        />
                        <span className="w-8 text-right font-mono text-[10px] text-white tabular-nums">{val}</span>
                      </div>
                    );
                  })}
                </div>

                {/* COLOR */}
                <div className="space-y-2">
                  <div className="text-[9px] font-mono uppercase tracking-widest text-[#666666] border-b border-[#1f1f1f] pb-1">
                    Color
                  </div>
                  {[
                    { key: 'temperature', label: 'Temperatura', min: -100, max: 100 },
                    { key: 'tint', label: 'Tinte', min: -100, max: 100 },
                    { key: 'saturation', label: 'Saturación', min: -100, max: 100 },
                    { key: 'vibrance', label: 'Vibrance', min: -100, max: 100 },
                  ].map(({ key, label, min, max }) => {
                    const val = adjustments[key as keyof Adjustments];
                    return (
                      <div key={key} className="flex items-center space-x-2">
                        <span className="w-20 text-[#a0a0a0] text-[11px] truncate">{label}</span>
                        <input
                          type="range"
                          min={min}
                          max={max}
                          value={val}
                          onChange={(e) =>
                            setAdjustments((prev) => ({ ...prev, [key]: parseInt(e.target.value) || 0 }))
                          }
                          className="flex-1 h-1.5 bg-[#1f1f1f] rounded-lg appearance-none cursor-pointer accent-[#ff0033]"
                        />
                        <span className="w-8 text-right font-mono text-[10px] text-white tabular-nums">{val}</span>
                      </div>
                    );
                  })}
                </div>

                {/* DETALLE */}
                <div className="space-y-2">
                  <div className="text-[9px] font-mono uppercase tracking-widest text-[#666666] border-b border-[#1f1f1f] pb-1">
                    Detalle
                  </div>
                  {[
                    { key: 'clarity', label: 'Claridad', min: -100, max: 100 },
                    { key: 'sharpness', label: 'Nitidez', min: 0, max: 100 },
                  ].map(({ key, label, min, max }) => {
                    const val = adjustments[key as keyof Adjustments];
                    return (
                      <div key={key} className="flex items-center space-x-2">
                        <span className="w-20 text-[#a0a0a0] text-[11px] truncate">{label}</span>
                        <input
                          type="range"
                          min={min}
                          max={max}
                          value={val}
                          onChange={(e) =>
                            setAdjustments((prev) => ({ ...prev, [key]: parseInt(e.target.value) || 0 }))
                          }
                          className="flex-1 h-1.5 bg-[#1f1f1f] rounded-lg appearance-none cursor-pointer accent-[#ff0033]"
                        />
                        <span className="w-8 text-right font-mono text-[10px] text-white tabular-nums">{val}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {activeLeftTab === 'presets' && (
              <div className="space-y-3">
                <div className="flex items-center space-x-2 pb-2 border-b border-[#1f1f1f]">
                  <span className="text-[11px] text-[#a0a0a0]">Intensidad</span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={adjustments.filterIntensity}
                    onChange={(e) => {
                      const v = parseInt(e.target.value) || 100;
                      setAdjustments((prev) => ({ ...prev, filterIntensity: v }));
                    }}
                    className="flex-1 h-1.5 bg-[#1f1f1f] rounded-lg appearance-none cursor-pointer accent-[#ff0033]"
                  />
                  <span className="font-mono text-[10px] text-white">{adjustments.filterIntensity}%</span>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {PRESETS.map((p, idx) => (
                    <button
                      key={p.name}
                      onClick={() => applyPreset(idx)}
                      className={`flex flex-col items-center p-2 rounded-xl border transition-all cursor-pointer ${
                        activePreset === idx
                          ? 'border-[#ff0033] bg-[#ff0033]/15 shadow-[0_0_10px_rgba(255,0,51,0.2)]'
                          : 'border-[#1f1f1f] bg-[#111111] hover:border-[#333333]'
                      }`}
                    >
                      <span className="text-[10px] font-bold text-white mb-0.5">{p.name}</span>
                      <span className="text-[8px] font-mono text-[#777777]">
                        {Object.keys(p.adj).length ? `${Object.keys(p.adj).length} FX` : 'RAW'}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {activeLeftTab === 'hsl' && (
              <div className="space-y-4">
                <div className="text-[9px] font-mono uppercase tracking-widest text-[#666666] border-b border-[#1f1f1f] pb-1">
                  Canales de Color
                </div>
                <div className="flex flex-wrap gap-2">
                  {hsl.channels.map((ch, idx) => (
                    <button
                      key={ch.name}
                      onClick={() => setHsl((prev) => ({ ...prev, activeChannel: idx }))}
                      className={`w-7 h-7 rounded-full transition-transform cursor-pointer border ${
                        hsl.activeChannel === idx ? 'scale-125 border-white ring-2 ring-[#ff0033]' : 'border-transparent opacity-80 hover:opacity-100'
                      }`}
                      style={{ backgroundColor: ch.color }}
                      title={ch.name}
                    />
                  ))}
                </div>

                <div className="space-y-3 pt-2">
                  <div className="text-xs font-semibold text-white">
                    Canal: {hsl.channels[hsl.activeChannel].name}
                  </div>
                  {(['hue', 'sat', 'lum'] as const).map((prop) => {
                    const label = prop === 'hue' ? 'Matiz' : prop === 'sat' ? 'Saturación' : 'Luminosidad';
                    const val = hsl.channels[hsl.activeChannel][prop];
                    return (
                      <div key={prop} className="flex items-center space-x-2">
                        <span className="w-20 text-[#a0a0a0] text-[11px]">{label}</span>
                        <input
                          type="range"
                          min={-100}
                          max={100}
                          value={val}
                          onChange={(e) => {
                            const v = parseInt(e.target.value) || 0;
                            setHsl((prev) => {
                              const nextCh = [...prev.channels];
                              nextCh[prev.activeChannel] = { ...nextCh[prev.activeChannel], [prop]: v };
                              return { ...prev, channels: nextCh };
                            });
                          }}
                          className="flex-1 h-1.5 bg-[#1f1f1f] rounded-lg appearance-none cursor-pointer accent-[#ff0033]"
                        />
                        <span className="w-8 text-right font-mono text-[10px] text-white tabular-nums">{val}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {activeLeftTab === 'effects' && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="text-[9px] font-mono uppercase tracking-widest text-[#666666] border-b border-[#1f1f1f] pb-1">
                    Efectos Ópticos
                  </div>
                  {[
                    { key: 'vignette', label: 'Viñeta', min: -100, max: 100 },
                    { key: 'grain', label: 'Grano', min: 0, max: 100 },
                    { key: 'fade', label: 'Desvanecer', min: 0, max: 100 },
                    { key: 'sepia', label: 'Sepia', min: 0, max: 100 },
                  ].map(({ key, label, min, max }) => {
                    const val = adjustments[key as keyof Adjustments];
                    return (
                      <div key={key} className="flex items-center space-x-2">
                        <span className="w-20 text-[#a0a0a0] text-[11px]">{label}</span>
                        <input
                          type="range"
                          min={min}
                          max={max}
                          value={val}
                          onChange={(e) =>
                            setAdjustments((prev) => ({ ...prev, [key]: parseInt(e.target.value) || 0 }))
                          }
                          className="flex-1 h-1.5 bg-[#1f1f1f] rounded-lg appearance-none cursor-pointer accent-[#ff0033]"
                        />
                        <span className="w-8 text-right font-mono text-[10px] text-white tabular-nums">{val}</span>
                      </div>
                    );
                  })}
                </div>

                <div className="space-y-2">
                  <div className="text-[9px] font-mono uppercase tracking-widest text-[#666666] border-b border-[#1f1f1f] pb-1">
                    Transformación
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => handleRotate(90)}
                      className="py-2 px-3 rounded-xl bg-[#111111] hover:bg-[#1a1a1a] border border-[#222222] text-xs font-mono text-white transition cursor-pointer min-h-[44px]"
                    >
                      ↻ 90°
                    </button>
                    <button
                      onClick={() => handleRotate(-90)}
                      className="py-2 px-3 rounded-xl bg-[#111111] hover:bg-[#1a1a1a] border border-[#222222] text-xs font-mono text-white transition cursor-pointer min-h-[44px]"
                    >
                      ↺ -90°
                    </button>
                    <button
                      onClick={() => handleFlip('h')}
                      className={`py-2 px-3 rounded-xl border text-xs font-mono transition cursor-pointer min-h-[44px] ${
                        flipH ? 'bg-[#ff0033]/20 border-[#ff0033] text-white' : 'bg-[#111111] border-[#222222] text-[#a0a0a0]'
                      }`}
                    >
                      ↔ Espejo H
                    </button>
                    <button
                      onClick={() => handleFlip('v')}
                      className={`py-2 px-3 rounded-xl border text-xs font-mono transition cursor-pointer min-h-[44px] ${
                        flipV ? 'bg-[#ff0033]/20 border-[#ff0033] text-white' : 'bg-[#111111] border-[#222222] text-[#a0a0a0]'
                      }`}
                    >
                      ↕ Espejo V
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* CENTER: Canvas Workspace */}
        <main className="flex-1 flex items-center justify-center p-4 sm:p-6 bg-[#030303] relative overflow-hidden min-h-[360px]">
          <div
            className="max-w-full max-h-full flex items-center justify-center transition-transform duration-200"
            style={{
              transform: `rotate(${rotation}deg) scaleX(${flipH ? -1 : 1}) scaleY(${flipV ? -1 : 1})`,
            }}
          >
            <canvas
              ref={mainCanvasRef}
              className="max-w-full max-h-[calc(100vh-220px)] object-contain shadow-2xl rounded-lg border border-[#1f1f1f]"
            />
          </div>

          <div className="absolute bottom-4 right-4 bg-[#0a0a0a]/90 backdrop-blur-md border border-[#1f1f1f] px-3 py-1.5 rounded-xl font-mono text-[10px] text-[#888888] shadow-lg">
            {docDimensions.width} × {docDimensions.height} px
          </div>
        </main>

        {/* RIGHT PANEL: Histogram, Tone Curves, History */}
        <aside className="w-full lg:w-64 bg-[#0a0a0a] border-t lg:border-t-0 lg:border-l border-[#1f1f1f] flex flex-col shrink-0 max-h-[38vh] lg:max-h-full overflow-y-auto momentum-scroll p-4 space-y-4">
          {/* Histograma */}
          <div className="space-y-2">
            <div className="text-[9px] font-mono uppercase tracking-widest text-[#666666]">Histograma</div>
            <canvas ref={histCanvasRef} width={220} height={90} className="w-full h-24 bg-[#080808] rounded-xl border border-[#1f1f1f]" />
          </div>

          {/* Curvas de Tono */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[9px] font-mono uppercase tracking-widest text-[#666666]">Curvas de Tono</span>
              <div className="flex space-x-1">
                {(['rgb', 'r', 'g', 'b'] as const).map((c) => (
                  <button
                    key={c}
                    onClick={() => setCurves((prev) => ({ ...prev, activeChannel: c }))}
                    className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-bold uppercase transition cursor-pointer ${
                      curves.activeChannel === c
                        ? c === 'rgb'
                          ? 'bg-white text-black'
                          : c === 'r'
                          ? 'bg-[#ff4444] text-white'
                          : c === 'g'
                          ? 'bg-[#44cc44] text-black'
                          : 'bg-[#4488ff] text-white'
                        : 'bg-[#141414] text-[#777777] hover:text-white'
                    }`}
                  >
                    {c.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>
            <canvas
              ref={curvesCanvasRef}
              width={220}
              height={140}
              onMouseDown={handleCurveMouseDown}
              onMouseMove={handleCurveMouseMove}
              onMouseUp={handleCurveMouseUp}
              onDoubleClick={handleCurveDoubleClick}
              className="w-full h-36 bg-[#080808] rounded-xl border border-[#1f1f1f] cursor-crosshair"
            />
          </div>

          {/* Historia */}
          <div className="space-y-2 flex-1 flex flex-col min-h-[140px]">
            <div className="flex items-center justify-between">
              <span className="text-[9px] font-mono uppercase tracking-widest text-[#666666]">Historial</span>
              <div className="flex space-x-1">
                <button
                  onClick={handleUndo}
                  disabled={historyIndex <= 0}
                  className="px-2 py-1 rounded bg-[#141414] text-white text-[10px] hover:bg-[#222222] disabled:opacity-30 cursor-pointer min-h-[30px]"
                >
                  ↶
                </button>
                <button
                  onClick={handleRedo}
                  disabled={historyIndex >= history.length - 1}
                  className="px-2 py-1 rounded bg-[#141414] text-white text-[10px] hover:bg-[#222222] disabled:opacity-30 cursor-pointer min-h-[30px]"
                >
                  ↷
                </button>
              </div>
            </div>

            <div className="flex-1 bg-[#080808] rounded-xl border border-[#1f1f1f] p-1.5 overflow-y-auto max-h-36 space-y-1">
              {history.map((h, i) => (
                <div
                  key={i}
                  onClick={() => {
                    setAdjustments(h.adjustments);
                    setCurves(JSON.parse(JSON.stringify(h.curves)));
                    setHsl(JSON.parse(JSON.stringify(h.hsl)));
                    setActivePreset(h.activePreset);
                    setRotation(h.rotation);
                    setFlipH(h.flipH);
                    setFlipV(h.flipV);
                    setHistoryIndex(i);
                  }}
                  className={`px-2 py-1 rounded text-[10px] flex items-center justify-between cursor-pointer transition ${
                    historyIndex === i ? 'bg-[#ff0033]/20 text-white font-bold' : 'text-[#888888] hover:bg-[#141414] hover:text-white'
                  }`}
                >
                  <span className="truncate">{h.label}</span>
                  <span className="font-mono text-[8px] opacity-60 ml-2">{h.time}</span>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>

      {/* EXPORT CENTER MODAL (Engine + Integration Hub + Print Engine + API Automation) */}
      {isExportOpen && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xl flex items-center justify-center p-2 sm:p-4 animate-in fade-in duration-200">
          <div className="w-full max-w-5xl h-[90vh] bg-[#0a0a0a] border border-[#1f1f1f] rounded-2xl shadow-2xl flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="h-14 border-b border-[#1f1f1f] px-5 flex items-center justify-between shrink-0">
              <div className="flex items-center space-x-3">
                <span className="w-2.5 h-2.5 rounded-full bg-[#ff0033]" />
                <h3 className="font-bold text-sm text-white">Export Center & Integration Hub</h3>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#ff0033]/15 text-[#ff0033] border border-[#ff0033]/30">
                  Engine v4.0
                </span>
              </div>
              <button
                onClick={() => setIsExportOpen(false)}
                className="w-8 h-8 rounded-full bg-[#141414] hover:bg-[#222222] flex items-center justify-center text-white text-xs cursor-pointer min-h-[44px] min-w-[44px]"
              >
                ✕
              </button>
            </div>

            {/* Modal Body: Sidebar & Main */}
            <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
              {/* Export Sidebar */}
              <div className="w-full md:w-56 bg-[#080808] border-b md:border-b-0 md:border-r border-[#1f1f1f] p-3 overflow-y-auto shrink-0 space-y-3">
                <div className="space-y-1">
                  <div className="text-[9px] font-mono uppercase tracking-widest text-[#666666] px-2 py-1">
                    Descargar Raster & Vector
                  </div>
                  {(['png', 'jpg', 'webp', 'svg', 'pdf'] as const).map((fmt) => (
                    <button
                      key={fmt}
                      onClick={() => setExportSection(fmt)}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs transition text-left cursor-pointer min-h-[44px] ${
                        exportSection === fmt ? 'bg-[#ff0033]/20 text-white font-bold border border-[#ff0033]/40' : 'text-[#a0a0a0] hover:bg-[#141414] hover:text-white'
                      }`}
                    >
                      <span className="uppercase font-bold">{fmt}</span>
                      <span className="text-[9px] font-mono text-[#666666]">
                        {fmt === 'png' ? 'Sin Pérdida' : fmt === 'jpg' ? 'Comprimido' : fmt === 'webp' ? 'Web 8K' : fmt === 'svg' ? 'Vector' : 'Documento'}
                      </span>
                    </button>
                  ))}
                </div>

                <div className="space-y-1">
                  <div className="text-[9px] font-mono uppercase tracking-widest text-[#666666] px-2 py-1">
                    Impresión & PDF/X
                  </div>
                  <button
                    onClick={() => setExportSection('print')}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs transition text-left cursor-pointer min-h-[44px] ${
                      exportSection === 'print' ? 'bg-[#ff0033]/20 text-white font-bold border border-[#ff0033]/40' : 'text-[#a0a0a0] hover:bg-[#141414] hover:text-white'
                    }`}
                  >
                    <span>PDF Print / Bleed</span>
                    <span className="text-[9px] font-mono text-[#666666]">300 DPI</span>
                  </button>
                </div>

                <div className="space-y-1">
                  <div className="text-[9px] font-mono uppercase tracking-widest text-[#666666] px-2 py-1">
                    Desarrollo & Tokens
                  </div>
                  {(['json', 'bundle', 'api', 'embed'] as const).map((sec) => (
                    <button
                      key={sec}
                      onClick={() => setExportSection(sec)}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs transition text-left cursor-pointer min-h-[44px] ${
                        exportSection === sec ? 'bg-[#ff0033]/20 text-white font-bold border border-[#ff0033]/40' : 'text-[#a0a0a0] hover:bg-[#141414] hover:text-white'
                      }`}
                    >
                      <span>{sec === 'json' ? 'Document JSON' : sec === 'bundle' ? 'Paquete ZIP' : sec === 'api' ? 'API REST' : 'Embed Code'}</span>
                      <span className="text-[9px] font-mono text-[#666666]">
                        {sec === 'json' ? '{}' : sec === 'bundle' ? '.ZIP' : sec === 'api' ? 'POST' : '⟨⟩'}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Export Main Content Area */}
              <div className="flex-1 p-5 overflow-y-auto space-y-5 momentum-scroll bg-[#0a0a0a]">
                {exportSection === 'png' && (
                  <div className="space-y-4 max-w-xl">
                    <h4 className="text-sm font-bold text-white uppercase tracking-wider">Exportar PNG Alta Fidelidad</h4>
                    <p className="text-xs text-[#a0a0a0]">Formato raster lossless con soporte para transparencia y color de 24/32 bits.</p>
                    <div className="grid grid-cols-2 gap-3 pt-2">
                      <button
                        onClick={() => handleExportRaster('png', 1)}
                        className="p-3.5 rounded-xl bg-[#111111] hover:bg-[#1a1a1a] border border-[#222222] hover:border-[#ff0033] flex flex-col text-left transition cursor-pointer min-h-[44px]"
                      >
                        <span className="font-bold text-xs text-white">1× Resolución Original</span>
                        <span className="text-[10px] font-mono text-[#777777]">{docDimensions.width} × {docDimensions.height} px</span>
                      </button>
                      <button
                        onClick={() => handleExportRaster('png', 2)}
                        className="p-3.5 rounded-xl bg-[#111111] hover:bg-[#1a1a1a] border border-[#222222] hover:border-[#ff0033] flex flex-col text-left transition cursor-pointer min-h-[44px]"
                      >
                        <span className="font-bold text-xs text-white">2× Retina / 4K</span>
                        <span className="text-[10px] font-mono text-[#777777]">{docDimensions.width * 2} × {docDimensions.height * 2} px</span>
                      </button>
                    </div>
                  </div>
                )}

                {exportSection === 'jpg' && (
                  <div className="space-y-4 max-w-xl">
                    <h4 className="text-sm font-bold text-white uppercase tracking-wider">Exportar JPG Optimizado</h4>
                    <p className="text-xs text-[#a0a0a0]">Compresión fotográfica con fondo sólido de alta velocidad de carga.</p>
                    <button
                      onClick={() => handleExportRaster('jpg', 1, 0.92)}
                      className="px-5 py-3 rounded-xl bg-[#ff0033] hover:bg-[#cc0029] text-white font-bold text-xs transition cursor-pointer min-h-[44px]"
                    >
                      Descargar JPG (Calidad 92%)
                    </button>
                  </div>
                )}

                {exportSection === 'webp' && (
                  <div className="space-y-4 max-w-xl">
                    <h4 className="text-sm font-bold text-white uppercase tracking-wider">Exportar WebP Next-Gen</h4>
                    <p className="text-xs text-[#a0a0a0]">Formato ultra eficiente para plataformas web con compresión superior a JPEG y PNG.</p>
                    <button
                      onClick={() => handleExportRaster('webp', 1, 0.9)}
                      className="px-5 py-3 rounded-xl bg-[#ff0033] hover:bg-[#cc0029] text-white font-bold text-xs transition cursor-pointer min-h-[44px]"
                    >
                      Descargar WebP
                    </button>
                  </div>
                )}

                {exportSection === 'svg' && (
                  <div className="space-y-4 max-w-xl">
                    <h4 className="text-sm font-bold text-white uppercase tracking-wider">Exportar SVG Vectorial Embebido</h4>
                    <p className="text-xs text-[#a0a0a0]">Contenedor escalable con metadata Dublin Core RDF y data URL embebida.</p>
                    <button
                      onClick={handleExportSVG}
                      className="px-5 py-3 rounded-xl bg-[#ff0033] hover:bg-[#cc0029] text-white font-bold text-xs transition cursor-pointer min-h-[44px]"
                    >
                      Descargar SVG
                    </button>
                  </div>
                )}

                {exportSection === 'pdf' && (
                  <div className="space-y-4 max-w-xl">
                    <h4 className="text-sm font-bold text-white uppercase tracking-wider">Exportar PDF Digital</h4>
                    <p className="text-xs text-[#a0a0a0]">Documento estándar con ajuste exacto a las dimensiones del lienzo.</p>
                    <button
                      onClick={() => handleExportPDF(false)}
                      className="px-5 py-3 rounded-xl bg-[#ff0033] hover:bg-[#cc0029] text-white font-bold text-xs transition cursor-pointer min-h-[44px]"
                    >
                      Descargar PDF Digital
                    </button>
                  </div>
                )}

                {exportSection === 'print' && (
                  <div className="space-y-4 max-w-xl">
                    <h4 className="text-sm font-bold text-white uppercase tracking-wider">PDF Print / Preprensa</h4>
                    <p className="text-xs text-[#a0a0a0]">Genera un PDF A4/A3 con 3mm de sangrado (bleed) y marcas de corte para imprenta.</p>
                    <button
                      onClick={() => handleExportPDF(true)}
                      className="px-5 py-3 rounded-xl bg-[#ff0033] hover:bg-[#cc0029] text-white font-bold text-xs transition cursor-pointer min-h-[44px]"
                    >
                      Descargar PDF con Sangrado (Bleed 3mm)
                    </button>
                  </div>
                )}

                {exportSection === 'json' && (
                  <div className="space-y-4 max-w-xl">
                    <h4 className="text-sm font-bold text-white uppercase tracking-wider">Modelo del Documento JSON</h4>
                    <p className="text-xs text-[#a0a0a0]">Guarda la parametrización completa del archivo para restauración instantánea.</p>
                    <button
                      onClick={handleExportJSON}
                      className="px-5 py-3 rounded-xl bg-[#111111] hover:bg-[#1a1a1a] border border-[#222222] text-white font-bold text-xs transition cursor-pointer min-h-[44px]"
                    >
                      Descargar document.json
                    </button>
                  </div>
                )}

                {exportSection === 'bundle' && (
                  <div className="space-y-4 max-w-xl">
                    <h4 className="text-sm font-bold text-white uppercase tracking-wider">Paquete Completo ZIP</h4>
                    <p className="text-xs text-[#a0a0a0]">Empaqueta exports (PNG, JPG), código fuente React, datos JSON y README.</p>
                    <button
                      onClick={handleExportZIPBundle}
                      className="px-5 py-3 rounded-xl bg-[#ff0033] hover:bg-[#cc0029] text-white font-bold text-xs transition cursor-pointer min-h-[44px]"
                    >
                      Generar y Descargar Paquete .ZIP
                    </button>
                  </div>
                )}

                {exportSection === 'api' && (
                  <div className="space-y-4">
                    <h4 className="text-sm font-bold text-white uppercase tracking-wider">API REST & Automatización</h4>
                    <p className="text-xs text-[#a0a0a0]">Endpoints simulados basados en el Document Model para integración headless.</p>
                    <pre className="p-4 rounded-xl bg-[#050505] border border-[#1f1f1f] text-[11px] font-mono text-[#a0a0a0] overflow-x-auto">
{`POST /api/export HTTP/1.1
Content-Type: application/json

{
  "format": "webp",
  "width": ${docDimensions.width},
  "height": ${docDimensions.height},
  "quality": 92,
  "adjustments": ${JSON.stringify(adjustments, null, 2)}
}`}
                    </pre>
                  </div>
                )}

                {exportSection === 'embed' && (
                  <div className="space-y-4">
                    <h4 className="text-sm font-bold text-white uppercase tracking-wider">Código Embebible (Embed & Web Component)</h4>
                    <div className="space-y-2">
                      <div className="text-[10px] font-mono text-[#666666]">IFRAME RESPONSIVE</div>
                      <pre className="p-3 rounded-xl bg-[#050505] border border-[#1f1f1f] text-[10px] font-mono text-[#a0a0a0] overflow-x-auto">
{`<div style="position:relative;width:100%;padding-bottom:100%;">
  <iframe src="${window.location.origin}" style="position:absolute;inset:0;width:100%;height:100%;border:0;" loading="lazy"></iframe>
</div>`}
                      </pre>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
