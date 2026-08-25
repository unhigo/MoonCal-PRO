import React, { useState, useEffect, useRef, useCallback } from 'react';
import { BsSolidIcon } from './BootstrapIcons';
import { UserSettings } from '../types';
import { ImageEditorWorkspace } from './ImageEditorWorkspace';
import { DraggableValueSelector } from './DraggableValueSelector';
import { ExportCenterModal } from './export/ExportCenterModal';
import { createDocumentFromStudio } from '../export/documentModel';

interface LunarStudioEditorProps {
  settings: UserSettings;
  onOpenCatalog?: () => void;
}

/* ================= Astronomical calculations ================= */
const SYNODIC_MONTH = 29.530588853;
const REFERENCE_NEW_MOON_JD = 2451550.1;

function getMoonPhase(date: Date): number {
  const noon = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12, 0, 0);
  const jd = noon.getTime() / 86400000 + 2440587.5;
  let phase = ((jd - REFERENCE_NEW_MOON_JD) % SYNODIC_MONTH) / SYNODIC_MONTH;
  if (phase < 0) phase += 1;
  return phase;
}

function getIllumination(phase: number): number {
  return (1 - Math.cos(2 * Math.PI * phase)) / 2;
}

function getPhaseAngle(phase: number): number {
  return phase * 360;
}

function getPhaseName(phase: number): string {
  const p = ((phase % 1) + 1) % 1;
  const Q = 0.02;
  if (p < Q || p > 1 - Q) return 'Luna Nueva';
  if (Math.abs(p - 0.25) < Q) return 'Cuarto Creciente';
  if (Math.abs(p - 0.5) < Q) return 'Luna Llena';
  if (Math.abs(p - 0.75) < Q) return 'Cuarto Menguante';
  if (p < 0.25) return 'Luna Creciente';
  if (p < 0.5) return 'Gibosa Creciente';
  if (p < 0.75) return 'Gibosa Menguante';
  return 'Luna Menguante';
}

function moonLitPath(r: number, phase: number, southern: boolean): string {
  let p = ((phase % 1) + 1) % 1;
  if (southern) p = (1 - p) % 1;
  const angle = 2 * Math.PI * p;
  const rx = r * Math.cos(angle);
  const absRx = Math.abs(rx);
  const waxing = p < 0.5;
  if (p < 0.0005) return '';
  if (Math.abs(p - 0.5) < 0.0005) {
    return `M 0 ${-r} A ${r} ${r} 0 1 1 0 ${r} A ${r} ${r} 0 1 1 0 ${-r} Z`;
  }
  const limbSweep = waxing ? 1 : 0;
  let termSweep;
  if (rx > 0) termSweep = waxing ? 0 : 1;
  else termSweep = waxing ? 1 : 0;
  return [
    `M 0 ${-r}`,
    `A ${r} ${r} 0 0 ${limbSweep} 0 ${r}`,
    `A ${absRx} ${r} 0 0 ${termSweep} 0 ${-r}`,
    'Z'
  ].join(' ');
}

function moonPreviewSVG(phase: number, size: number, palette: Palette, southern?: boolean): string {
  const r = size / 2 - 1;
  const lit = moonLitPath(r, phase, !!southern);
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true"><g transform="translate(${size / 2} ${size / 2})"><circle cx="0" cy="0" r="${r}" fill="${palette.dark}" stroke="${palette.muted}" stroke-width="0.75"/>${lit ? `<path d="${lit}" fill="${palette.lit}"/>` : ''}</g></svg>`;
}

function crossesTarget(prev: number, curr: number, target: number): boolean {
  if (target === 0) return prev > curr;
  return prev < target && curr >= target;
}

function getUpcomingPhases(from: Date, count = 4) {
  const targets = [
    { name: 'Luna Nueva', frac: 0 },
    { name: 'Cuarto Creciente', frac: 0.25 },
    { name: 'Luna Llena', frac: 0.5 },
    { name: 'Cuarto Menguante', frac: 0.75 }
  ];
  const results: { name: string; date: Date }[] = [];
  const start = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  const maxDays = 400;
  let prevPhase = getMoonPhase(start);
  for (let d = 1; d <= maxDays && results.length < count; d++) {
    const day = new Date(start);
    day.setDate(start.getDate() + d);
    const phase = getMoonPhase(day);
    for (let i = 0; i < targets.length; i++) {
      if (crossesTarget(prevPhase, phase, targets[i].frac)) {
        results.push({ name: targets[i].name, date: new Date(day) });
      }
    }
    prevPhase = phase;
  }
  return results.sort((a, b) => a.date.getTime() - b.date.getTime()).slice(0, count);
}

/* ================= Palettes & Layouts ================= */
interface Palette {
  id: string;
  name: string;
  bg: string;
  lit: string;
  dark: string;
  text: string;
  muted: string;
  accent: string;
}

const PALETTES: Palette[] = [
  { id: 'void', name: 'Void', bg: '#000000', lit: '#ffffff', dark: '#0d0d0d', text: '#f5f5f5', muted: '#4d4d4d', accent: '#ffffff' },
  { id: 'charcoal', name: 'Charcoal', bg: '#1a1a1a', lit: '#eaeaea', dark: '#262626', text: '#d4d4d4', muted: '#5c5c5c', accent: '#a3a3a3' },
  { id: 'deep-space', name: 'Deep Space', bg: '#0a0e1a', lit: '#dfe6ff', dark: '#141a2e', text: '#c7d0ee', muted: '#3d4869', accent: '#7c93ff' },
  { id: 'midnight', name: 'Midnight', bg: '#0d1117', lit: '#c9d1d9', dark: '#161b22', text: '#adbac7', muted: '#3a434d', accent: '#539bf5' },
  { id: 'eclipse', name: 'Eclipse', bg: '#160a0a', lit: '#ffd9c0', dark: '#241110', text: '#e9c2b3', muted: '#5c3630', accent: '#ff7a59' },
  { id: 'nebula', name: 'Nebula', bg: '#120819', lit: '#ecd9ff', dark: '#20112e', text: '#d3bce8', muted: '#4d3466', accent: '#b06bff' },
  { id: 'gold-leaf', name: 'Gold Leaf', bg: '#0b0900', lit: '#ffd85e', dark: '#1c1704', text: '#e6c766', muted: '#5c4d1a', accent: '#ffcf33' },
  { id: 'arctic', name: 'Arctic', bg: '#e9f1f6', lit: '#1b2a33', dark: '#cfe0ea', text: '#2b3d47', muted: '#93aab8', accent: '#2f7fa8' }
];

function getPalette(id: string): Palette {
  return PALETTES.find(p => p.id === id) || PALETTES[0];
}

const LAYOUTS = [
  { id: 'anual', label: 'ANUAL' },
  { id: 'mensual', label: 'MENSUAL' },
  { id: 'zodiaco', label: 'ZODÍACO ♈' },
  { id: 'mareas', label: 'ONDA MAREAS 🌊' },
  { id: 'lemniscata', label: 'LEMNISCATA ∞' },
  { id: 'piramide', label: 'PIRÁMIDE 🔺' },
  { id: 'circular', label: 'CIRCULAR' },
  { id: 'espiral', label: 'ESPIRAL' },
  { id: 'radial', label: 'RADIAL' },
  { id: 'orbita', label: 'ÓRBITA' },
  { id: 'compact', label: 'COMPACT' },
  { id: 'dynamic', label: 'DYNAMIC' }
];

const MONTHS_ES = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC'];
const MONTHS_LONG_ES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];

interface StudioSettings {
  year: number;
  month: number;
  layout: string;
  palette: string;
  title: string;
  moonSize: number;
  padding: number;
  textSize: number;
  glow: number;
  blur: number;
  starField: boolean;
  constellations: boolean;
  gridOverlay: boolean;
  hemisphere: 'north' | 'south';
  texture: 'clean' | 'noise' | 'halftone' | 'scanlines';
}

const DEFAULT_STUDIO_SETTINGS: StudioSettings = {
  year: 2026,
  month: 7, // August
  layout: 'anual',
  palette: 'void',
  title: 'CALENDARIO LUNAR',
  moonSize: 8,
  padding: 14,
  textSize: 10,
  glow: 0,
  blur: 0,
  starField: false,
  constellations: false,
  gridOverlay: false,
  hemisphere: 'north',
  texture: 'clean'
};

function daysInMonth(y: number, m: number): number {
  return new Date(y, m + 1, 0).getDate();
}

function isSameDay(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

/* ================= Scene Builders ================= */
interface Glyph {
  x: number;
  y: number;
  r: number;
  phase: number;
  today: boolean;
}

interface Label {
  x: number;
  y: number;
  text: string;
  size: number;
  anchor: 'start' | 'middle' | 'end';
  weight?: number;
  letterSpacing?: number;
  opacity?: number;
  baseline?: string;
}

interface SceneData {
  width: number;
  height: number;
  glyphs: Glyph[];
  labels: Label[];
  title?: Label;
}

function annualScene(s: StudioSettings, today: Date, compact: boolean): SceneData {
  const r = s.moonSize;
  const step = r * 2 + s.padding;
  const gutter = compact ? 24 : 56;
  const headerH = compact ? 16 : 34;
  const glyphs: Glyph[] = [];
  const labels: Label[] = [];

  for (let m = 0; m < 12; m++) {
    const dim = daysInMonth(s.year, m);
    const cy = headerH + m * step + step / 2 + 40;
    labels.push({ x: gutter - 14, y: cy, text: MONTHS_ES[m], size: s.textSize, anchor: 'end', opacity: 0.6, baseline: 'middle', letterSpacing: 1 });
    for (let d = 1; d <= dim; d++) {
      const date = new Date(s.year, m, d);
      glyphs.push({ x: gutter + (d - 1) * step + step / 2, y: cy, r: r, phase: getMoonPhase(date), today: isSameDay(date, today) });
    }
  }
  if (!compact) {
    for (let d = 1; d <= 31; d++) {
      labels.push({ x: gutter + (d - 1) * step + step / 2, y: headerH + 30, text: String(d), size: s.textSize - 2, anchor: 'middle', opacity: 0.4, baseline: 'middle' });
    }
  }
  const width = gutter + 31 * step + 20;
  const height = headerH + 40 + 12 * step + 24;
  const title: Label = { x: gutter, y: 20, text: s.title + ' ' + s.year, size: s.textSize + 4, anchor: 'start', weight: 700, letterSpacing: 4, opacity: 0.9 };
  return { width, height, glyphs, labels, title };
}

function monthlyScene(s: StudioSettings, today: Date): SceneData {
  const r = s.moonSize * 2.4;
  const cell = r * 2 + s.padding * 2;
  const cols = 7;
  const marginX = 40;
  const topH = 90;
  const dow = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
  const glyphs: Glyph[] = [];
  const labels: Label[] = [];
  const dim = daysInMonth(s.year, s.month);
  const firstDow = (new Date(s.year, s.month, 1).getDay() + 6) % 7;

  for (let i = 0; i < 7; i++) {
    labels.push({ x: marginX + i * cell + cell / 2, y: topH - 18, text: dow[i], size: s.textSize, anchor: 'middle', opacity: 0.5 });
  }
  for (let d = 1; d <= dim; d++) {
    const idx = firstDow + d - 1;
    const col = idx % 7;
    const row = Math.floor(idx / 7);
    const cx = marginX + col * cell + cell / 2;
    const cy = topH + row * cell + cell / 2;
    const date = new Date(s.year, s.month, d);
    glyphs.push({ x: cx, y: cy, r: r, phase: getMoonPhase(date), today: isSameDay(date, today) });
    labels.push({ x: cx, y: cy + r + s.textSize + 2, text: String(d), size: s.textSize, anchor: 'middle', opacity: 0.55 });
  }
  const rows = Math.ceil((firstDow + dim) / 7);
  const width = marginX * 2 + cols * cell;
  const height = topH + rows * cell + 30;
  const title: Label = { x: marginX, y: 34, text: MONTHS_LONG_ES[s.month].toUpperCase() + ' ' + s.year, size: s.textSize + 8, anchor: 'start', weight: 700, letterSpacing: 3 };
  return { width, height, glyphs, labels, title };
}

function circularScene(s: StudioSettings, today: Date): SceneData {
  const dim = daysInMonth(s.year, s.month);
  const r = s.moonSize * 1.6;
  const ring = Math.max(180, dim * (r + s.padding) * 0.9);
  const size = (ring + r) * 2 + 100;
  const cx = size / 2, cy = size / 2;
  const glyphs: Glyph[] = [];
  const labels: Label[] = [];

  for (let d = 1; d <= dim; d++) {
    const a = (-Math.PI / 2) + ((d - 1) / dim) * Math.PI * 2;
    const x = cx + Math.cos(a) * ring;
    const y = cy + Math.sin(a) * ring;
    const date = new Date(s.year, s.month, d);
    glyphs.push({ x, y, r, phase: getMoonPhase(date), today: isSameDay(date, today) });
    labels.push({ x: cx + Math.cos(a) * (ring + r + 12), y: cy + Math.sin(a) * (ring + r + 12), text: String(d), size: s.textSize - 1, anchor: 'middle', opacity: 0.4, baseline: 'middle' });
  }
  const title: Label = { x: cx, y: cy, text: MONTHS_LONG_ES[s.month].toUpperCase(), size: s.textSize + 6, anchor: 'middle', weight: 700, letterSpacing: 4, baseline: 'middle', opacity: 0.9 };
  labels.push({ x: cx, y: cy + s.textSize + 10, text: String(s.year), size: s.textSize, anchor: 'middle', opacity: 0.5, baseline: 'middle' });
  return { width: size, height: size, glyphs, labels, title };
}

function spiralScene(s: StudioSettings, today: Date): SceneData {
  const r = s.moonSize;
  const glyphs: Glyph[] = [];
  const labels: Label[] = [];
  const days: Date[] = [];
  for (let m = 0; m < 12; m++) {
    const dim = daysInMonth(s.year, m);
    for (let d = 1; d <= dim; d++) days.push(new Date(s.year, m, d));
  }
  const turns = 6;
  const total = days.length;
  const angPerDay = (Math.PI * 2 * turns) / total;
  const startR = Math.max(150, (r * 2 + 2) / angPerDay);
  const spacing = (r + s.padding) * 0.5;
  let maxR = 0;
  const points = days.map((date, i) => {
    const t = i / total;
    const a = -Math.PI / 2 + t * Math.PI * 2 * turns;
    const rad = startR + spacing * (a + Math.PI / 2);
    maxR = Math.max(maxR, rad);
    return { date, a, rad };
  });
  const size = (maxR + r) * 2 + 80;
  const cx = size / 2, cy = size / 2;
  for (let i = 0; i < points.length; i++) {
    const p = points[i];
    glyphs.push({ x: cx + Math.cos(p.a) * p.rad, y: cy + Math.sin(p.a) * p.rad, r, phase: getMoonPhase(p.date), today: isSameDay(p.date, today) });
  }
  const title: Label = { x: cx, y: cy, text: String(s.year), size: s.textSize + 10, anchor: 'middle', weight: 700, letterSpacing: 4, baseline: 'middle', opacity: 0.9 };
  return { width: size, height: size, glyphs, labels, title };
}

function radialScene(s: StudioSettings, today: Date): SceneData {
  const r = s.moonSize;
  const step = r * 2 + s.padding;
  const innerR = 70;
  const size = (innerR + 31 * step + r) * 2 + 60;
  const cx = size / 2, cy = size / 2;
  const glyphs: Glyph[] = [];
  const labels: Label[] = [];

  for (let m = 0; m < 12; m++) {
    const a = -Math.PI / 2 + (m / 12) * Math.PI * 2;
    const dim = daysInMonth(s.year, m);
    labels.push({ x: cx + Math.cos(a) * (innerR - 20), y: cy + Math.sin(a) * (innerR - 20), text: MONTHS_ES[m], size: s.textSize - 1, anchor: 'middle', opacity: 0.5, baseline: 'middle' });
    for (let d = 1; d <= dim; d++) {
      const rad = innerR + (d - 1) * step + step / 2;
      const date = new Date(s.year, m, d);
      glyphs.push({ x: cx + Math.cos(a) * rad, y: cy + Math.sin(a) * rad, r, phase: getMoonPhase(date), today: isSameDay(date, today) });
    }
  }
  const title: Label = { x: cx, y: cy, text: String(s.year), size: s.textSize + 6, anchor: 'middle', weight: 700, baseline: 'middle', letterSpacing: 3, opacity: 0.9 };
  return { width: size, height: size, glyphs, labels, title };
}

function orbitScene(s: StudioSettings, today: Date): SceneData {
  const r = s.moonSize;
  const ringGap = r * 2 + s.padding;
  const innerR = 60;
  const size = (innerR + 12 * ringGap + r) * 2 + 60;
  const cx = size / 2, cy = size / 2;
  const glyphs: Glyph[] = [];
  const labels: Label[] = [];

  for (let m = 0; m < 12; m++) {
    const ring = innerR + m * ringGap;
    const dim = daysInMonth(s.year, m);
    labels.push({ x: cx, y: cy - ring, text: MONTHS_ES[m], size: s.textSize - 3, anchor: 'middle', opacity: 0.45, baseline: 'middle' });
    for (let d = 1; d <= dim; d++) {
      const a = -Math.PI / 2 + ((d - 1) / dim) * Math.PI * 2;
      const date = new Date(s.year, m, d);
      glyphs.push({ x: cx + Math.cos(a) * ring, y: cy + Math.sin(a) * ring, r: r * 0.8, phase: getMoonPhase(date), today: isSameDay(date, today) });
    }
  }
  const title: Label = { x: cx, y: cy, text: String(s.year), size: s.textSize + 4, anchor: 'middle', weight: 700, baseline: 'middle', opacity: 0.9 };
  return { width: size, height: size, glyphs, labels, title };
}

function zodiacScene(s: StudioSettings, today: Date): SceneData {
  const glyphs: Glyph[] = [];
  const labels: Label[] = [];
  const size = 880;
  const cx = size / 2, cy = size / 2;
  const r = s.moonSize * 1.1;

  const zodiacSigns = [
    { name: 'Aries', glyph: '♈', startDeg: 0 },
    { name: 'Tauro', glyph: '♉', startDeg: 30 },
    { name: 'Géminis', glyph: '♊', startDeg: 60 },
    { name: 'Cáncer', glyph: '♋', startDeg: 90 },
    { name: 'Leo', glyph: '♌', startDeg: 120 },
    { name: 'Virgo', glyph: '♍', startDeg: 150 },
    { name: 'Libra', glyph: '♎', startDeg: 180 },
    { name: 'Escorpio', glyph: '♏', startDeg: 210 },
    { name: 'Sagitario', glyph: '♐', startDeg: 240 },
    { name: 'Capricornio', glyph: '♑', startDeg: 270 },
    { name: 'Acuario', glyph: '♒', startDeg: 300 },
    { name: 'Piscis', glyph: '♓', startDeg: 330 },
  ];

  // Outer Zodiac Ring
  const outerR = 360;
  const lunarTrackR = 290;
  const innerR = 190;

  // Draw 12 Zodiac Houses
  zodiacSigns.forEach((z, idx) => {
    const midAngle = (idx * 30 + 15 - 90) * (Math.PI / 180);
    const labelX = cx + Math.cos(midAngle) * outerR;
    const labelY = cy + Math.sin(midAngle) * outerR;
    labels.push({
      x: labelX,
      y: labelY,
      text: `${z.glyph} ${z.name.toUpperCase()}`,
      size: s.textSize + 1,
      anchor: 'middle',
      weight: 600,
      opacity: 0.85,
      baseline: 'middle'
    });
  });

  // Calculate annual days distributed across the 12 Zodiac houses (360 degrees)
  const totalDays: Date[] = [];
  for (let m = 0; m < 12; m++) {
    const dim = daysInMonth(s.year, m);
    for (let d = 1; d <= dim; d++) {
      totalDays.push(new Date(s.year, m, d));
    }
  }

  totalDays.forEach((date, i) => {
    const angle = ((i / totalDays.length) * 360 - 90) * (Math.PI / 180);
    // Radial position with slight harmonic variation
    const currentR = lunarTrackR + Math.sin(i * 0.2) * 8;
    const gx = cx + Math.cos(angle) * currentR;
    const gy = cy + Math.sin(angle) * currentR;

    glyphs.push({
      x: gx,
      y: gy,
      r,
      phase: getMoonPhase(date),
      today: isSameDay(date, today)
    });

    // Month boundary marker
    if (date.getDate() === 1) {
      const tagR = lunarTrackR - 26;
      labels.push({
        x: cx + Math.cos(angle) * tagR,
        y: cy + Math.sin(angle) * tagR,
        text: MONTHS_ES[date.getMonth()],
        size: s.textSize - 1,
        anchor: 'middle',
        weight: 700,
        opacity: 0.9,
        baseline: 'middle'
      });
    }
  });

  const title: Label = {
    x: cx,
    y: cy - 14,
    text: `ZODÍACO CELESTE · ${s.year}`,
    size: s.textSize + 7,
    anchor: 'middle',
    weight: 700,
    letterSpacing: 4,
    opacity: 0.95,
    baseline: 'middle'
  };
  labels.push({
    x: cx,
    y: cy + 18,
    text: '12 CASAS ASTROLÓGICAS · CICLO SINÓDICO J2000',
    size: s.textSize - 2,
    anchor: 'middle',
    opacity: 0.5,
    letterSpacing: 2,
    baseline: 'middle'
  });
  labels.push({
    x: size - 30,
    y: size - 20,
    text: 'Creado con LunaCal • lunacal.app',
    size: s.textSize - 2,
    anchor: 'end',
    opacity: 0.35
  });

  return { width: size, height: size, glyphs, labels, title };
}

function tidesScene(s: StudioSettings, today: Date): SceneData {
  const glyphs: Glyph[] = [];
  const labels: Label[] = [];
  const width = 1000;
  const height = 680;
  const dim = daysInMonth(s.year, s.month);
  const r = s.moonSize * 1.5;

  const startX = 70;
  const endX = width - 70;
  const stepX = (endX - startX) / (dim - 1);
  const baselineY = height / 2 + 30;
  const amplitude = 140;

  // Title and Axis Info
  const title: Label = {
    x: startX,
    y: 50,
    text: `ONDA DE MAREAS & CICLOS LUNARES · ${MONTHS_LONG_ES[s.month].toUpperCase()} ${s.year}`,
    size: s.textSize + 6,
    anchor: 'start',
    weight: 700,
    letterSpacing: 3,
    opacity: 0.95
  };

  labels.push({
    x: startX,
    y: 76,
    text: 'Amplitud mareal oceánica: Mareas Vivas (Sizigia) vs. Mareas Muertas (Cuadraturas)',
    size: s.textSize,
    anchor: 'start',
    opacity: 0.55
  });

  // Reference lines labels
  labels.push({ x: startX - 15, y: baselineY - amplitude, text: '+4.8m PLEAMAR MÁXIMA', size: s.textSize - 2, anchor: 'end', opacity: 0.45, baseline: 'middle' });
  labels.push({ x: startX - 15, y: baselineY, text: '0.0m NIVEL MEDIO', size: s.textSize - 2, anchor: 'end', opacity: 0.35, baseline: 'middle' });
  labels.push({ x: startX - 15, y: baselineY + amplitude, text: '-4.5m BAJAMAR', size: s.textSize - 2, anchor: 'end', opacity: 0.45, baseline: 'middle' });

  for (let d = 1; d <= dim; d++) {
    const date = new Date(s.year, s.month, d);
    const phase = getMoonPhase(date);
    const curX = startX + (d - 1) * stepX;
    
    // Wave height based on cosine harmonic of phase (spring tides at phase 0 and 0.5)
    const tideCos = Math.cos(2 * Math.PI * phase * 2);
    const curY = baselineY - tideCos * amplitude;

    glyphs.push({
      x: curX,
      y: curY,
      r,
      phase,
      today: isSameDay(date, today)
    });

    // Day label below
    labels.push({
      x: curX,
      y: height - 60,
      text: String(d),
      size: s.textSize,
      anchor: 'middle',
      opacity: 0.6
    });

    // High tide / Spring tide highlights
    const isSpringTide = phase < 0.04 || Math.abs(phase - 0.5) < 0.04;
    const isNeapTide = Math.abs(phase - 0.25) < 0.04 || Math.abs(phase - 0.75) < 0.04;

    if (isSpringTide) {
      labels.push({
        x: curX,
        y: curY - r - 12,
        text: 'VIVA',
        size: s.textSize - 2,
        anchor: 'middle',
        weight: 700,
        opacity: 0.9
      });
    } else if (isNeapTide) {
      labels.push({
        x: curX,
        y: curY + r + 14,
        text: 'MUERTA',
        size: s.textSize - 3,
        anchor: 'middle',
        opacity: 0.6
      });
    }
  }

  labels.push({
    x: width - 30,
    y: height - 20,
    text: 'Creado con LunaCal • lunacal.app',
    size: s.textSize - 2,
    anchor: 'end',
    opacity: 0.35
  });

  return { width, height, glyphs, labels, title };
}

function lemniscataScene(s: StudioSettings, today: Date): SceneData {
  const glyphs: Glyph[] = [];
  const labels: Label[] = [];
  const width = 1050;
  const height = 660;
  const cx = width / 2;
  const cy = height / 2 + 20;
  const r = s.moonSize * 0.95;

  const totalDays: Date[] = [];
  for (let m = 0; m < 12; m++) {
    const dim = daysInMonth(s.year, m);
    for (let d = 1; d <= dim; d++) {
      totalDays.push(new Date(s.year, m, d));
    }
  }

  const a = 440; // horizontal lobe scale
  const b = 240; // vertical lobe scale

  totalDays.forEach((date, i) => {
    const t = (i / totalDays.length) * (2 * Math.PI);
    const denom = 1 + Math.sin(t) * Math.sin(t);
    const gx = cx + (a * Math.cos(t)) / denom;
    const gy = cy + (b * Math.sin(t) * Math.cos(t)) / denom;

    glyphs.push({
      x: gx,
      y: gy,
      r,
      phase: getMoonPhase(date),
      today: isSameDay(date, today)
    });

    // Mark Month First Days
    if (date.getDate() === 1) {
      const normalAngle = t + Math.PI / 2;
      const offset = 22;
      labels.push({
        x: gx + Math.cos(normalAngle) * offset,
        y: gy + Math.sin(normalAngle) * offset,
        text: MONTHS_ES[date.getMonth()],
        size: s.textSize - 1,
        anchor: 'middle',
        weight: 700,
        opacity: 0.85,
        baseline: 'middle'
      });
    }
  });

  const title: Label = {
    x: cx,
    y: 54,
    text: `LEMNISCATA LUNAR · ${s.year}`,
    size: s.textSize + 8,
    anchor: 'middle',
    weight: 700,
    letterSpacing: 6,
    opacity: 0.95
  };

  labels.push({
    x: cx,
    y: cy - 25,
    text: 'CICLO PERPETUO · SÍMBOLO DE INFINITO ∞',
    size: s.textSize - 1,
    anchor: 'middle',
    letterSpacing: 3,
    opacity: 0.5,
    baseline: 'middle'
  });
  labels.push({
    x: cx,
    y: cy + 18,
    text: `${totalDays.length} DÍAS ORBITALES`,
    size: s.textSize - 2,
    anchor: 'middle',
    opacity: 0.4,
    baseline: 'middle'
  });
  labels.push({
    x: width - 30,
    y: height - 20,
    text: 'Creado con LunaCal • lunacal.app',
    size: s.textSize - 2,
    anchor: 'end',
    opacity: 0.35
  });

  return { width, height, glyphs, labels, title };
}

function pyramidScene(s: StudioSettings, today: Date): SceneData {
  const glyphs: Glyph[] = [];
  const labels: Label[] = [];
  const r = s.moonSize * 1.05;
  const step = r * 2 + s.padding * 1.1;

  const totalDays: Date[] = [];
  for (let m = 0; m < 12; m++) {
    const dim = daysInMonth(s.year, m);
    for (let d = 1; d <= dim; d++) {
      totalDays.push(new Date(s.year, m, d));
    }
  }

  // 27 levels: 1 + 2 + 3 + ... + 27 = 378 slots (fits 365/366 days)
  const levels = 27;
  const width = Math.max(920, levels * step + 120);
  const height = 90 + levels * step + 60;
  const cx = width / 2;
  let dayIdx = 0;

  for (let lvl = 1; lvl <= levels && dayIdx < totalDays.length; lvl++) {
    const rowY = 90 + (lvl - 1) * step + step / 2;
    const rowW = lvl * step;
    const startX = cx - rowW / 2 + step / 2;

    labels.push({
      x: cx - rowW / 2 - 16,
      y: rowY,
      text: `N${lvl}`,
      size: s.textSize - 3,
      anchor: 'end',
      opacity: 0.25,
      baseline: 'middle'
    });

    for (let col = 0; col < lvl && dayIdx < totalDays.length; col++) {
      const date = totalDays[dayIdx];
      const gx = startX + col * step;

      glyphs.push({
        x: gx,
        y: rowY,
        r,
        phase: getMoonPhase(date),
        today: isSameDay(date, today)
      });

      if (date.getDate() === 1) {
        labels.push({
          x: gx,
          y: rowY - r - 4,
          text: MONTHS_ES[date.getMonth()],
          size: s.textSize - 3,
          anchor: 'middle',
          weight: 700,
          opacity: 0.75
        });
      }

      dayIdx++;
    }
  }

  const title: Label = {
    x: cx,
    y: 40,
    text: `PIRÁMIDE LUNAR ASCENDENTE · ${s.year}`,
    size: s.textSize + 6,
    anchor: 'middle',
    weight: 700,
    letterSpacing: 4,
    opacity: 0.95
  };

  labels.push({
    x: width - 30,
    y: height - 20,
    text: 'Creado con LunaCal • lunacal.app',
    size: s.textSize - 2,
    anchor: 'end',
    opacity: 0.35
  });

  return { width, height, glyphs, labels, title };
}

function dynamicScene(s: StudioSettings, today: Date): SceneData {
  const width = 1050;
  const height = 750;
  const r = s.moonSize;
  const glyphs: Glyph[] = [];
  const labels: Label[] = [];

  const seasons = [
    { name: 'INVIERNO · TIERRA', startMonth: 0, endMonth: 2, yCenter: 160 },
    { name: 'PRIMAVERA · AIRE', startMonth: 3, endMonth: 5, yCenter: 300 },
    { name: 'VERANO · FUEGO', startMonth: 6, endMonth: 8, yCenter: 440 },
    { name: 'OTOÑO · AGUA', startMonth: 9, endMonth: 11, yCenter: 580 },
  ];

  seasons.forEach((season, sIdx) => {
    labels.push({
      x: 40,
      y: season.yCenter - 30,
      text: season.name,
      size: s.textSize + 1,
      anchor: 'start',
      weight: 700,
      letterSpacing: 2,
      opacity: 0.85
    });

    let seasonDays: Date[] = [];
    for (let m = season.startMonth; m <= season.endMonth; m++) {
      const dim = daysInMonth(s.year, m);
      for (let d = 1; d <= dim; d++) {
        seasonDays.push(new Date(s.year, m, d));
      }
    }

    const totalDays = seasonDays.length;
    const availableWidth = width - 120;
    const stepX = availableWidth / (totalDays - 1);

    seasonDays.forEach((date, i) => {
      const x = 60 + i * stepX;
      // Ondulación sinusoidal dinámica
      const wave = Math.sin((i / totalDays) * Math.PI * 4) * 16;
      const y = season.yCenter + wave;
      const phase = getMoonPhase(date);

      glyphs.push({
        x,
        y,
        r,
        phase,
        today: isSameDay(date, today)
      });

      if (date.getDate() === 1) {
        labels.push({
          x,
          y: y + r + 16,
          text: MONTHS_ES[date.getMonth()],
          size: s.textSize - 2,
          anchor: 'middle',
          weight: 700,
          opacity: 0.75
        });
      }
    });
  });

  const title: Label = {
    x: 40,
    y: 50,
    text: `FLUJO DINÁMICO ESTACIONAL · ${s.year}`,
    size: s.textSize + 6,
    anchor: 'start',
    weight: 700,
    letterSpacing: 3,
    opacity: 0.95
  };

  labels.push({
    x: width - 40,
    y: height - 25,
    text: 'Creado con LunaCal • lunacal.app',
    size: s.textSize - 2,
    anchor: 'end',
    opacity: 0.35
  });

  return { width, height, glyphs, labels, title };
}

function buildScene(s: StudioSettings, today: Date): SceneData {
  switch (s.layout) {
    case 'mensual': return monthlyScene(s, today);
    case 'zodiaco': return zodiacScene(s, today);
    case 'mareas': return tidesScene(s, today);
    case 'lemniscata': return lemniscataScene(s, today);
    case 'piramide': return pyramidScene(s, today);
    case 'circular': return circularScene(s, today);
    case 'espiral': return spiralScene(s, today);
    case 'radial': return radialScene(s, today);
    case 'orbita': return orbitScene(s, today);
    case 'compact': return annualScene(s, today, true);
    case 'dynamic': return dynamicScene(s, today);
    default: return annualScene(s, today, false);
  }
}

function mulberry32(seed: number) {
  return function () {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const LunarStudioEditor: React.FC<LunarStudioEditorProps> = ({ settings: globalSettings, onOpenCatalog }) => {
  const today = new Date();
  const [past, setPast] = useState<StudioSettings[]>([]);
  const [present, setPresent] = useState<StudioSettings>(DEFAULT_STUDIO_SETTINGS);
  const [future, setFuture] = useState<StudioSettings[]>([]);

  const [panel, setPanel] = useState<string>('design');
  const [collapsed, setCollapsed] = useState<boolean>(false);
  const [mode, setMode] = useState<'calendar' | 'canvas'>('calendar');
  const [exportOpen, setExportOpen] = useState<boolean>(false);
  const [isExportCenterOpen, setIsExportCenterOpen] = useState<boolean>(false);
  const [imageEditorOpen, setImageEditorOpen] = useState<boolean>(false);

  const [zoom, setZoom] = useState<number>(1);
  const [offset, setOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [box, setBox] = useState<{ w: number; h: number }>({ w: 0, h: 0 });

  const [aiPromptType, setAiPromptType] = useState<'title' | 'quote' | 'daily_insight'>('title');
  const [aiLoading, setAiLoading] = useState<boolean>(false);
  const [aiResult, setAiResult] = useState<string>('');
  const [aiError, setAiError] = useState<string | null>(null);

  const handleGenerateAI = async (type: 'title' | 'quote' | 'daily_insight') => {
    setAiLoading(true);
    setAiError(null);
    try {
      const res = await fetch('/api/lunar-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          promptType: type,
          year: present.year,
          month: present.month,
          themeName: present.layout,
          language: 'es'
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Error al conectar con IA Studio');
      setAiResult(data.text || 'Sin respuesta');
    } catch (err: any) {
      setAiError(err.message || 'Error de red');
    } finally {
      setAiLoading(false);
    }
  };

  const canvasWrapRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);
  const lastKeyRef = useRef<string>('');
  const [sceneDim, setSceneDim] = useState<{ w: number; h: number }>({ w: 800, h: 600 });

  const commit = useCallback((p: Partial<StudioSettings>) => {
    setPast(prev => [...prev, present]);
    setPresent(prev => ({ ...prev, ...p }));
    setFuture([]);
  }, [present]);

  const undo = useCallback(() => {
    if (past.length === 0) return;
    const prev = past[past.length - 1];
    setPast(past.slice(0, -1));
    setFuture([present, ...future]);
    setPresent(prev);
  }, [past, present, future]);

  const redo = useCallback(() => {
    if (future.length === 0) return;
    const next = future[0];
    setFuture(future.slice(1));
    setPast([...past, present]);
    setPresent(next);
  }, [future, past, present]);

  // Keyboard shortcuts for Undo/Redo
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const meta = e.metaKey || e.ctrlKey;
      if (!meta) return;
      if (e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) redo(); else undo();
      } else if (e.key.toLowerCase() === 'y') {
        e.preventDefault();
        redo();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [undo, redo]);

  // ResizeObserver for canvas wrapper
  useEffect(() => {
    if (!canvasWrapRef.current) return;
    const ro = new ResizeObserver((entries) => {
      const r = entries[0].contentRect;
      setBox({ w: r.width, h: r.height });
    });
    ro.observe(canvasWrapRef.current);
    return () => ro.disconnect();
  }, []);

  const palette = getPalette(present.palette);
  const scene = buildScene(present, today);
  const sceneW = scene.width;
  const sceneH = scene.height;

  useEffect(() => {
    setSceneDim({ w: sceneW, h: sceneH });
    const key = `${present.layout}|${present.month}|${present.year}`;
    if (key !== lastKeyRef.current) {
      lastKeyRef.current = key;
      setZoom(1);
      setOffset({ x: 0, y: 0 });
    }
  }, [present.layout, present.month, present.year, sceneW, sceneH]);

  const fit = (box.w && box.h) ? Math.min(box.w / sceneW, box.h / sceneH) * 0.9 : 1;
  const transformStyle = `translate(-50%, -50%) translate(${offset.x}px, ${offset.y}px) scale(${fit * zoom})`;

  // Pan / drag handlers
  const handlePointerDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest('.canvas-ui')) return;
    draggingRef.current = { x: e.clientX, y: e.clientY, ox: offset.x, oy: offset.y };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const handlePointerMove = (e: React.PointerEvent) => {
    if (!draggingRef.current) return;
    const d = draggingRef.current;
    setOffset({ x: d.ox + (e.clientX - d.x), y: d.oy + (e.clientY - d.y) });
  };
  const handlePointerUp = () => {
    draggingRef.current = null;
  };
  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    setZoom(z => Math.min(4, Math.max(0.2, z * (e.deltaY > 0 ? 0.92 : 1.08))));
  };

  // Export functions
  const serializeSVG = (svg: SVGSVGElement) => {
    const clone = svg.cloneNode(true) as SVGSVGElement;
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    const w = Number(svg.getAttribute('width')) || 1000;
    const h = Number(svg.getAttribute('height')) || 1000;
    const xml = new XMLSerializer().serializeToString(clone);
    return { xml, width: w, height: h };
  };

  const triggerDownload = (href: string, name: string) => {
    const a = document.createElement('a');
    a.href = href;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const doExport = (fmt: 'svg' | 'png') => {
    const svg = document.querySelector('#studio-scene-svg') as SVGSVGElement;
    if (!svg) return;
    const filename = `luna-${present.layout}-${present.year}`;
    if (fmt === 'svg') {
      const data = serializeSVG(svg);
      const blob = new Blob([`<?xml version="1.0" encoding="UTF-8"?>\n${data.xml}`], { type: 'image/svg+xml' });
      triggerDownload(URL.createObjectURL(blob), filename + '.svg');
    } else {
      const data = serializeSVG(svg);
      const svgBlob = new Blob([data.xml], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(svgBlob);
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = data.width * 2;
        canvas.height = data.height * 2;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.scale(2, 2);
          ctx.drawImage(img, 0, 0);
          URL.revokeObjectURL(url);
          canvas.toBlob((blob) => {
            if (blob) triggerDownload(URL.createObjectURL(blob), filename + '.png');
          }, 'image/png');
        }
      };
      img.src = url;
    }
    setExportOpen(false);
  };

  /* ================= Stars & Defs ================= */
  let stars: { x: number; y: number; r: number; o: number }[] = [];
  if (present.starField || present.constellations) {
    const rng = mulberry32(1337 + present.year * 31 + present.month);
    const count = Math.min(Math.round(scene.width * scene.height / 6000), 400);
    for (let i = 0; i < count; i++) {
      stars.push({ x: rng() * scene.width, y: rng() * scene.height, r: rng() * 1.1 + 0.2, o: rng() * 0.6 + 0.15 });
    }
  }

  let lines: { x1: number; y1: number; x2: number; y2: number }[] = [];
  if (present.constellations && stars.length >= 6) {
    for (let i = 0; i < stars.length - 1; i += 3) {
      const a = stars[i], b = stars[i + 1];
      if (Math.hypot(a.x - b.x, a.y - b.y) < scene.width * 0.18) {
        lines.push({ x1: a.x, y1: a.y, x2: b.x, y2: b.y });
      }
    }
  }

  return (
    <div className={`flex flex-col h-[calc(100vh-3.5rem)] w-full overflow-hidden bg-[#050505] text-white font-mono ${mode === 'canvas' ? 'mode-canvas' : ''}`}>
      {/* Studio Sub-Header */}
      <div className="h-12 sm:h-14 flex-shrink-0 flex items-center justify-between px-3 sm:px-4 border-b border-[#181818] bg-[#080808]">
        {/* Left Info */}
        <div className="flex items-center space-x-2 sm:space-x-3">
          <span className="text-xs sm:text-sm font-bold tracking-wider text-white font-sans">
            {MONTHS_ES[present.month]} {present.year}
          </span>
          <span className="rounded bg-[#121212] border border-[#222222] px-2 py-0.5 text-[10px] text-[#a0a0a0]">
            {palette.name}
          </span>
        </div>

        {/* Right Icon Actions */}
        <div className="flex items-center space-x-1.5 sm:space-x-2">
          <button
            onClick={undo}
            disabled={past.length === 0}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#222222] bg-[#111111] text-[#a0a0a0] hover:text-white hover:border-[#333333] disabled:opacity-30 transition cursor-pointer"
            title="Deshacer (Ctrl+Z)"
            aria-label="Deshacer"
          >
            <BsSolidIcon name="bi-arrow-counterclockwise" size={13} color="#ffffff" />
          </button>
          <button
            onClick={redo}
            disabled={future.length === 0}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#222222] bg-[#111111] text-[#a0a0a0] hover:text-white hover:border-[#333333] disabled:opacity-30 transition cursor-pointer"
            title="Rehacer (Ctrl+Y)"
            aria-label="Rehacer"
          >
            <BsSolidIcon name="bi-arrow-clockwise" size={13} color="#ffffff" />
          </button>

          <button
            onClick={() => setImageEditorOpen(true)}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#262626] bg-[#111111] text-white hover:bg-[#181818] hover:border-[#3a3a3a] transition cursor-pointer"
            title="Editor de Imágenes Avanzado"
            aria-label="Editor de Imágenes"
          >
            <BsSolidIcon name="bi-image-fill" size={13} color="#ffffff" />
          </button>

          {/* Export Master Center */}
          <button
            onClick={() => setIsExportCenterOpen(true)}
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-r from-[#ff0033] to-[#ff4400] hover:from-[#e6002e] hover:to-[#e63b00] text-white shadow-lg shadow-[#ff0033]/20 transition active:scale-95 cursor-pointer"
            title="Centro de Exportación Pro (8K, PDF 300DPI, Tokens, Embed, IA)"
            aria-label="Exportar"
          >
            <BsSolidIcon name="bi-download" size={13} color="#ffffff" />
          </button>
        </div>
      </div>

      {/* Main Body with Dual View on Mobile/Tablet & Side-by-Side on Desktop */}
      <div className="flex flex-col md:flex-row flex-1 min-h-0 relative">
        {/* Deep Space Minimalist Left Sidebar Container */}
        {mode !== 'canvas' && (
          <div
            id="lunar-studio-left-sidebar"
            className="flex flex-col md:flex-row order-2 md:order-1 flex-shrink-0 z-20 md:my-3 md:ml-3 md:rounded-[20px] bg-[#050505]/94 backdrop-blur-2xl border-y md:border border-white/10 shadow-[0_30px_80px_rgba(0,0,0,0.65)] overflow-hidden transition-all duration-300 md:max-h-[calc(100vh-8.2rem)] font-sans"
          >
            {/* Desktop Vertical Rail Navigation */}
            <nav className="hidden md:flex w-14 flex-shrink-0 flex-col items-center gap-1.5 border-r border-white/[0.055] bg-transparent py-3.5">
              {[
                { id: 'design', icon: 'bi-sliders', label: 'Diseño' },
                { id: 'phase', icon: 'bi-moon-fill', label: 'Fase' },
                { id: 'color', icon: 'bi-palette-fill', label: 'Color' },
                { id: 'astro', icon: 'bi-star-fill', label: 'Astro' },
                { id: 'month', icon: 'bi-calendar-month-fill', label: 'Mes' },
                { id: 'ai', icon: 'bi-robot', label: 'IA Studio' },
                { id: 'stats', icon: 'bi-bar-chart-fill', label: 'Stats' },
                { id: 'info', icon: 'bi-info-circle-fill', label: 'Info' },
              ].map(item => {
                const isActive = panel === item.id && !collapsed;
                return (
                  <button
                    key={item.id}
                    onClick={() => { setPanel(item.id); setCollapsed(false); }}
                    className={`group relative flex h-10 w-10 items-center justify-center rounded-xl transition-all duration-200 cursor-pointer ${
                      isActive
                        ? 'bg-white/[0.08] text-white shadow-sm'
                        : 'text-[#a0a0a0] hover:text-white hover:bg-white/[0.04] hover:translate-x-0.5'
                    }`}
                    title={item.label}
                  >
                    {/* Subtle Red Active Indicator with Soft Glow Halo */}
                    {isActive && (
                      <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r bg-[#ff0033] shadow-[0_0_12px_rgba(255,0,51,0.6)]" />
                    )}
                    <BsSolidIcon
                      name={item.icon}
                      size={15}
                      color={isActive ? '#ffffff' : '#a0a0a0'}
                    />
                  </button>
                );
              })}

              <div className="mt-auto" />
              <button
                onClick={() => setCollapsed(!collapsed)}
                className="group relative flex h-10 w-10 items-center justify-center rounded-xl text-[#a0a0a0] hover:text-white hover:bg-white/[0.04] hover:translate-x-0.5 transition-all duration-200 cursor-pointer"
                title={collapsed ? 'Abrir Panel Lateral' : 'Colapsar Panel Lateral'}
              >
                <BsSolidIcon name={collapsed ? 'bi-layout-sidebar-inset' : 'bi-layout-sidebar'} size={15} color="#a0a0a0" />
              </button>
            </nav>

            {/* Mobile / Tablet Horizontal Studio Navigation Strip */}
            <div className="md:hidden flex items-center gap-1.5 overflow-x-auto no-scrollbar px-3 py-2 bg-transparent border-b border-white/[0.055] flex-shrink-0 z-20">
              {[
                { id: 'design', icon: 'bi-sliders', label: 'Diseño' },
                { id: 'phase', icon: 'bi-moon-fill', label: 'Fase' },
                { id: 'color', icon: 'bi-palette-fill', label: 'Color' },
                { id: 'astro', icon: 'bi-star-fill', label: 'Astro' },
                { id: 'month', icon: 'bi-calendar-month-fill', label: 'Mes' },
                { id: 'ai', icon: 'bi-robot', label: 'IA Studio' },
                { id: 'stats', icon: 'bi-bar-chart-fill', label: 'Stats' },
                { id: 'info', icon: 'bi-info-circle-fill', label: 'Info' },
              ].map(item => {
                const isSelected = panel === item.id && !collapsed;
                return (
                  <button
                    key={item.id}
                    onClick={() => { setPanel(item.id); setCollapsed(false); }}
                    className={`relative flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs transition-all whitespace-nowrap min-h-[34px] flex-shrink-0 active:scale-95 cursor-pointer ${
                      isSelected
                        ? 'bg-white/[0.08] text-white border border-white/20 shadow-sm pl-3.5'
                        : 'text-[#a0a0a0] bg-white/[0.02] hover:bg-white/[0.05] hover:text-white border border-white/[0.06]'
                    }`}
                  >
                    {isSelected && (
                      <span className="absolute left-1.5 top-2 bottom-2 w-0.5 rounded-full bg-[#ff0033] shadow-[0_0_8px_rgba(255,0,51,0.6)]" />
                    )}
                    <BsSolidIcon
                      name={item.icon}
                      size={13}
                      color={isSelected ? '#ffffff' : '#a0a0a0'}
                    />
                    <span className="font-sans text-[10px] font-medium tracking-wide">{item.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Sidebar Controls Panel with Deep Space Minimalist Aesthetic */}
            {!collapsed && (
              <aside className="w-full md:w-76 lg:w-80 flex flex-col flex-1 md:flex-none flex-shrink-0 overflow-hidden text-xs">
                {/* 1. Sidebar Header */}
                <div className="hidden md:flex items-center justify-between px-4 py-3.5 border-b border-white/[0.055] bg-white/[0.01]">
                  <div className="flex items-center space-x-2.5">
                    <div className="relative flex h-7 w-7 items-center justify-center rounded-lg bg-white/[0.04] border border-white/10 shadow-[0_0_15px_rgba(255,255,255,0.05)]">
                      <BsSolidIcon name="bi-moon-stars" size={12} color="#ffffff" />
                      <span className="absolute -top-0.5 -right-0.5 flex h-1.5 w-1.5">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#ff0033] opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-[#ff0033]"></span>
                      </span>
                    </div>
                    <div>
                      <div className="text-[11px] font-bold tracking-wider text-white uppercase font-sans">
                        Panel de Control
                      </div>
                      <div className="text-[9px] text-[#a0a0a0] font-mono tracking-widest uppercase">
                        Espacio Profundo
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-1.5">
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-white/[0.04] border border-white/[0.08] text-[#a0a0a0]">
                      J2000
                    </span>
                  </div>
                </div>

                {/* 2. Scrollable Body Content */}
                <div className="overflow-y-auto p-3.5 sm:p-4 md:p-5 space-y-4 max-h-[38vh] sm:max-h-[42vh] md:max-h-[calc(100vh-14.5rem)] flex-1 custom-scrollbar">
                  {panel === 'phase' && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between border-b border-white/[0.055] pb-2">
                        <span className="text-xs font-bold uppercase tracking-widest text-white">Fase Actual</span>
                        <span className="text-[9px] font-mono text-[#a0a0a0]">EFEMÉRIDE HOY</span>
                      </div>
                      
                      <div className="flex items-center space-x-4 rounded-xl border border-white/[0.07] bg-white/[0.025] hover:bg-white/[0.04] p-4 transition-all duration-200 shadow-sm">
                        <div dangerouslySetInnerHTML={{ __html: moonPreviewSVG(getMoonPhase(today), 64, palette, present.hemisphere === 'south') }} />
                        <div>
                          <div className="text-[10px] text-[#a0a0a0] uppercase tracking-wider font-mono">Estado Lunar</div>
                          <div className="text-sm font-bold text-white mt-0.5">{getPhaseName(getMoonPhase(today))}</div>
                          <div className="text-[11px] text-[#a0a0a0] font-mono mt-0.5 flex items-center space-x-1.5">
                            <span className="h-1.5 w-1.5 rounded-full bg-[#ff0033] shadow-[0_0_6px_#ff0033]" />
                            <span>{Math.round(getIllumination(getMoonPhase(today)) * 100)}% iluminada</span>
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div className="rounded-xl border border-white/[0.07] bg-white/[0.025] p-3">
                          <div className="text-[10px] text-[#a0a0a0] uppercase font-mono">Iluminación</div>
                          <div className="text-base font-bold text-white mt-0.5 font-mono">{Math.round(getIllumination(getMoonPhase(today)) * 100)}%</div>
                        </div>
                        <div className="rounded-xl border border-white/[0.07] bg-white/[0.025] p-3">
                          <div className="text-[10px] text-[#a0a0a0] uppercase font-mono">Ángulo Orbital</div>
                          <div className="text-base font-bold text-white mt-0.5 font-mono">{getPhaseAngle(getMoonPhase(today)).toFixed(1)}°</div>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div className="text-[10px] uppercase tracking-widest text-[#a0a0a0] font-mono">Próximas Fases</div>
                        {getUpcomingPhases(today, 4).map((u, i) => (
                          <div key={i} className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.04] p-2.5 transition-all">
                            <div className="flex items-center space-x-2.5">
                              <span dangerouslySetInnerHTML={{ __html: moonPreviewSVG(u.name === 'Luna Nueva' ? 0 : u.name === 'Cuarto Creciente' ? 0.25 : u.name === 'Luna Llena' ? 0.5 : 0.75, 20, palette, present.hemisphere === 'south') }} />
                              <span className="text-xs text-white font-medium">{u.name}</span>
                            </div>
                            <span className="text-[11px] text-[#a0a0a0] font-mono">
                              {MONTHS_ES[u.date.getMonth()]} {u.date.getDate()}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {panel === 'design' && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between border-b border-white/[0.055] pb-2">
                        <span className="text-xs font-bold uppercase tracking-widest text-white">Diseño & Layouts</span>
                        <span className="text-[9px] font-mono text-[#a0a0a0]">CONFIGURADOR</span>
                      </div>
                      
                      <div className="space-y-2">
                        <div className="text-[10px] uppercase tracking-widest text-[#a0a0a0] font-mono">Año & Mes</div>
                        <div className="grid grid-cols-2 gap-2">
                          <div className="rounded-xl border border-white/[0.07] bg-white/[0.025] p-2.5 flex items-center justify-between">
                            <span className="text-[10px] text-[#a0a0a0] font-mono">Año</span>
                            <div className="flex items-center space-x-2">
                              <button onClick={() => commit({ year: present.year - 1 })} className="text-[#a0a0a0] hover:text-white transition cursor-pointer">◀</button>
                              <span className="text-xs font-bold text-white font-mono">{present.year}</span>
                              <button onClick={() => commit({ year: present.year + 1 })} className="text-[#a0a0a0] hover:text-white transition cursor-pointer">▶</button>
                            </div>
                          </div>
                          <div className="rounded-xl border border-white/[0.07] bg-white/[0.025] p-2.5 flex items-center justify-between">
                            <span className="text-[10px] text-[#a0a0a0] font-mono">Mes</span>
                            <div className="flex items-center space-x-2">
                              <button onClick={() => commit({ month: (present.month + 11) % 12 })} className="text-[#a0a0a0] hover:text-white transition cursor-pointer">◀</button>
                              <span className="text-xs font-bold text-white font-mono">{MONTHS_ES[present.month]}</span>
                              <button onClick={() => commit({ month: (present.month + 1) % 12 })} className="text-[#a0a0a0] hover:text-white transition cursor-pointer">▶</button>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div className="text-[10px] uppercase tracking-widest text-[#a0a0a0] font-mono">Estructura Visual</div>
                        <div className="grid grid-cols-2 gap-1.5">
                          {LAYOUTS.map(l => {
                            const isSelected = present.layout === l.id;
                            return (
                              <button
                                key={l.id}
                                onClick={() => commit({ layout: l.id })}
                                className={`rounded-xl border p-2 text-left text-[11px] font-medium transition-all duration-200 cursor-pointer ${
                                  isSelected
                                    ? 'border-white bg-white/[0.09] text-white shadow-sm'
                                    : 'border-white/[0.06] bg-white/[0.02] text-[#a0a0a0] hover:text-white hover:bg-white/[0.04]'
                                }`}
                              >
                                {l.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="space-y-3 pt-2 border-t border-white/[0.055]">
                        <div className="space-y-1.5">
                          <div className="flex justify-between text-[11px] text-[#a0a0a0]">
                            <span>Tamaño de la Luna</span>
                            <span className="font-mono text-white">{present.moonSize}px</span>
                          </div>
                          <input
                            type="range"
                            min={3}
                            max={24}
                            value={present.moonSize}
                            onChange={e => commit({ moonSize: Number(e.target.value) })}
                            className="w-full accent-[#ff0033] bg-white/10 h-1.5 rounded-lg cursor-pointer"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <div className="flex justify-between text-[11px] text-[#a0a0a0]">
                            <span>Espaciado (Padding)</span>
                            <span className="font-mono text-white">{present.padding}px</span>
                          </div>
                          <input
                            type="range"
                            min={0}
                            max={40}
                            value={present.padding}
                            onChange={e => commit({ padding: Number(e.target.value) })}
                            className="w-full accent-[#ff0033] bg-white/10 h-1.5 rounded-lg cursor-pointer"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <div className="flex justify-between text-[11px] text-[#a0a0a0]">
                            <span>Tamaño de Texto</span>
                            <span className="font-mono text-white">{present.textSize}px</span>
                          </div>
                          <input
                            type="range"
                            min={6}
                            max={22}
                            value={present.textSize}
                            onChange={e => commit({ textSize: Number(e.target.value) })}
                            className="w-full accent-[#ff0033] bg-white/10 h-1.5 rounded-lg cursor-pointer"
                          />
                        </div>
                      </div>

                      <div className="space-y-2 pt-2 border-t border-white/[0.055]">
                        <div className="text-[10px] uppercase tracking-widest text-[#a0a0a0] font-mono">Capas & Atmósfera</div>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            onClick={() => commit({ starField: !present.starField })}
                            className={`rounded-xl border p-2 text-xs transition-all duration-200 cursor-pointer ${
                              present.starField
                                ? 'border-white bg-white/[0.09] text-white shadow-sm'
                                : 'border-white/[0.06] bg-white/[0.02] text-[#a0a0a0] hover:text-white hover:bg-white/[0.04]'
                            }`}
                          >
                            Estrellas {present.starField ? 'ON' : 'OFF'}
                          </button>
                          <button
                            onClick={() => commit({ gridOverlay: !present.gridOverlay })}
                            className={`rounded-xl border p-2 text-xs transition-all duration-200 cursor-pointer ${
                              present.gridOverlay
                                ? 'border-white bg-white/[0.09] text-white shadow-sm'
                                : 'border-white/[0.06] bg-white/[0.02] text-[#a0a0a0] hover:text-white hover:bg-white/[0.04]'
                            }`}
                          >
                            Cuadrícula {present.gridOverlay ? 'ON' : 'OFF'}
                          </button>
                        </div>
                      </div>

                      <div className="space-y-2 pt-2 border-t border-white/[0.055]">
                        <div className="text-[10px] uppercase tracking-widest text-[#a0a0a0] font-mono">Hemisferio de Observación</div>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            onClick={() => commit({ hemisphere: 'north' })}
                            className={`rounded-xl border p-2 text-xs transition-all duration-200 cursor-pointer ${
                              present.hemisphere === 'north'
                                ? 'border-white bg-white/[0.09] text-white shadow-sm'
                                : 'border-white/[0.06] bg-white/[0.02] text-[#a0a0a0] hover:text-white hover:bg-white/[0.04]'
                            }`}
                          >
                            Norte ↑
                          </button>
                          <button
                            onClick={() => commit({ hemisphere: 'south' })}
                            className={`rounded-xl border p-2 text-xs transition-all duration-200 cursor-pointer ${
                              present.hemisphere === 'south'
                                ? 'border-white bg-white/[0.09] text-white shadow-sm'
                                : 'border-white/[0.06] bg-white/[0.02] text-[#a0a0a0] hover:text-white hover:bg-white/[0.04]'
                            }`}
                          >
                            Sur ↓
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {panel === 'color' && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between border-b border-white/[0.055] pb-2">
                        <span className="text-xs font-bold uppercase tracking-widest text-white">Paletas de Autor</span>
                        <span className="text-[9px] font-mono text-[#a0a0a0]">{PALETTES.length} ESTILOS</span>
                      </div>
                      <div className="space-y-2">
                        {PALETTES.map(p => {
                          const isSelected = present.palette === p.id;
                          return (
                            <button
                              key={p.id}
                              onClick={() => commit({ palette: p.id })}
                              className={`w-full flex items-center justify-between rounded-xl border p-3 transition-all duration-200 cursor-pointer ${
                                isSelected
                                  ? 'border-white bg-white/[0.09] text-white shadow-sm'
                                  : 'border-white/[0.06] bg-white/[0.02] text-[#a0a0a0] hover:text-white hover:bg-white/[0.04]'
                              }`}
                            >
                              <span className="text-xs font-bold uppercase tracking-wider">{p.name}</span>
                              <div className="flex items-center space-x-1.5">
                                {[p.bg, p.dark, p.muted, p.lit, p.accent].map((c, i) => (
                                  <span key={i} className="h-3.5 w-3.5 rounded-full border border-white/20" style={{ backgroundColor: c }} />
                                ))}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {panel === 'astro' && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between border-b border-white/[0.055] pb-2">
                        <span className="text-xs font-bold uppercase tracking-widest text-white">Efemérides Celestes</span>
                        <span className="text-[9px] font-mono text-[#a0a0a0]">ORBITAL</span>
                      </div>
                      <p className="text-xs text-[#a0a0a0] leading-relaxed">
                        Eventos calculados para {MONTHS_LONG_ES[present.month]} {present.year}.
                      </p>
                      <div className="space-y-2">
                        {getUpcomingPhases(new Date(present.year, present.month, 1), 6).map((e, idx) => (
                          <div key={idx} className="flex items-center space-x-3 rounded-xl border border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.04] p-3 transition-all">
                            <span dangerouslySetInnerHTML={{ __html: moonPreviewSVG(e.name === 'Luna Nueva' ? 0 : e.name === 'Cuarto Creciente' ? 0.25 : e.name === 'Luna Llena' ? 0.5 : 0.75, 26, palette, present.hemisphere === 'south') }} />
                            <div>
                              <div className="text-xs font-bold text-white">{e.name}</div>
                              <div className="text-[10px] text-[#a0a0a0] font-mono">
                                {e.date.toLocaleDateString('es-ES', { weekday: 'long', month: 'short', day: 'numeric' })}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {panel === 'month' && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between border-b border-white/[0.055] pb-2">
                        <span className="text-xs font-bold uppercase tracking-widest text-white">Control Temporal</span>
                        <span className="text-[9px] font-mono text-[#a0a0a0]">PRECISIÓN J2000</span>
                      </div>
                      
                      {/* Draggable Month */}
                      <DraggableValueSelector
                        id="draggable-editor-month"
                        value={present.month}
                        onChange={(m) => commit({ month: Number(m) })}
                        options={MONTHS_ES.map((name, idx) => ({
                          value: idx,
                          label: name,
                          sublabel: MONTHS_LONG_ES[idx],
                        }))}
                        label="Mes del Lienzo"
                        size="sm"
                        itemWidth={58}
                      />

                      {/* Draggable Year */}
                      <DraggableValueSelector
                        id="draggable-editor-year"
                        value={present.year}
                        onChange={(y) => commit({ year: Number(y) })}
                        min={2026}
                        max={2060}
                        label="Año"
                        size="sm"
                        itemWidth={64}
                      />

                      <div className="pt-2 border-t border-white/[0.055]">
                        <div className="text-[10px] uppercase tracking-widest text-[#a0a0a0] font-mono mb-2">Acceso Rápido a Meses</div>
                        <div className="grid grid-cols-3 gap-2">
                          {MONTHS_LONG_ES.map((m, idx) => {
                            const isSelected = present.month === idx;
                            return (
                              <button
                                key={idx}
                                onClick={() => commit({ month: idx })}
                                className={`rounded-xl border p-2.5 text-xs font-bold transition-all duration-200 cursor-pointer ${
                                  isSelected
                                    ? 'border-white bg-white/[0.09] text-white shadow-sm'
                                    : 'border-white/[0.06] bg-white/[0.02] text-[#a0a0a0] hover:text-white hover:bg-white/[0.04]'
                                }`}
                              >
                                {MONTHS_ES[idx]}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}

                  {panel === 'stats' && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between border-b border-white/[0.055] pb-2">
                        <span className="text-xs font-bold uppercase tracking-widest text-white">Estadísticas Lunares</span>
                        <span className="text-[9px] font-mono text-[#a0a0a0]">MÉTRICAS</span>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div className="rounded-xl border border-white/[0.07] bg-white/[0.025] p-3">
                          <div className="text-[10px] text-[#a0a0a0] uppercase font-mono">Año</div>
                          <div className="text-lg font-bold text-white mt-0.5 font-mono">{present.year}</div>
                        </div>
                        <div className="rounded-xl border border-white/[0.07] bg-white/[0.025] p-3">
                          <div className="text-[10px] text-[#a0a0a0] uppercase font-mono">Ciclo Sinódico</div>
                          <div className="text-base font-bold text-white mt-0.5 font-mono">29.53 d</div>
                        </div>
                      </div>
                      <p className="text-[11px] text-[#a0a0a0] leading-relaxed">
                        Cada año terrestre contiene ~12.37 lunaciones. El motor astronómico calcula con exactitud matemática la iluminación de cada fecha.
                      </p>
                    </div>
                  )}

                  {panel === 'ai' && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between border-b border-white/[0.055] pb-2">
                        <span className="text-xs font-bold uppercase tracking-widest text-white">IA Studio & Asistente</span>
                        <span className="text-[9px] font-mono text-[#ff0033] flex items-center space-x-1">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#ff0033] animate-pulse" />
                          <span>GEMINI LIVE</span>
                        </span>
                      </div>
                      <p className="text-xs text-[#a0a0a0] leading-relaxed">
                        Genera títulos editoriales, inspiración cósmica y frases astronómicas optimizadas para tu diseño mediante IA.
                      </p>

                      <div className="space-y-2">
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            onClick={() => { setAiPromptType('title'); handleGenerateAI('title'); }}
                            disabled={aiLoading}
                            className="rounded-xl border border-white/[0.07] bg-white/[0.025] hover:bg-white/[0.05] hover:border-white/20 p-2.5 text-xs text-white font-medium transition-all disabled:opacity-50 cursor-pointer"
                          >
                            {aiLoading && aiPromptType === 'title' ? 'Generando...' : '✨ Título Editorial'}
                          </button>
                          <button
                            onClick={() => { setAiPromptType('quote'); handleGenerateAI('quote'); }}
                            disabled={aiLoading}
                            className="rounded-xl border border-white/[0.07] bg-white/[0.025] hover:bg-white/[0.05] hover:border-white/20 p-2.5 text-xs text-white font-medium transition-all disabled:opacity-50 cursor-pointer"
                          >
                            {aiLoading && aiPromptType === 'quote' ? 'Generando...' : '🌌 Cita Cósmica'}
                          </button>
                        </div>
                      </div>

                      {aiError && (
                        <div className="rounded-xl border border-red-500/30 bg-red-950/20 p-3 text-xs text-red-400 font-mono">
                          {aiError}
                        </div>
                      )}

                      {aiResult && (
                        <div className="space-y-3 rounded-xl border border-white/[0.08] bg-white/[0.03] p-4">
                          <div className="text-[10px] uppercase tracking-wider text-[#a0a0a0] font-mono">Resultado Generado</div>
                          <div className="text-xs font-mono text-white leading-relaxed bg-black/60 p-3 rounded-lg border border-white/5">
                            {aiResult}
                          </div>
                          <button
                            onClick={() => {
                              commit({ title: aiResult.toUpperCase() });
                            }}
                            className="w-full rounded-xl bg-white text-black py-2.5 text-xs font-bold tracking-wider hover:bg-neutral-200 transition-all cursor-pointer active:scale-[0.98]"
                          >
                            Insertar en Título del Canvas
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {panel === 'info' && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between border-b border-white/[0.055] pb-2">
                        <span className="text-xs font-bold uppercase tracking-widest text-white">Sobre Editor™</span>
                        <span className="text-[9px] font-mono text-[#a0a0a0]">SISTEMA</span>
                      </div>
                      <p className="text-xs text-[#a0a0a0] leading-relaxed">
                        Plataforma avanzada de diseño editorial astronómico. Cada orbe lunar está renderizado mediante sombreado trigonométrico exacto basado en el ciclo sinódico real.
                      </p>
                      <div className="space-y-1.5 pt-2 border-t border-white/[0.055] text-[11px] text-[#a0a0a0] font-mono">
                        <div className="flex justify-between"><span>Deshacer:</span><span className="text-white">Ctrl + Z</span></div>
                        <div className="flex justify-between"><span>Rehacer:</span><span className="text-white">Ctrl + Y</span></div>
                        <div className="flex justify-between"><span>Zoom:</span><span className="text-white">Scroll</span></div>
                        <div className="flex justify-between"><span>Mover:</span><span className="text-white">Arrastrar</span></div>
                      </div>
                    </div>
                  )}
                </div>

                {/* 3. Sidebar Footer with Status Badge and Subtle Red Pulse */}
                <div className="mt-auto px-4 py-3 border-t border-white/[0.055] flex items-center justify-between bg-white/[0.01]">
                  <div className="flex items-center space-x-2">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#ff0033] opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-[#ff0033] shadow-[0_0_8px_#ff0033]"></span>
                    </span>
                    <span className="text-[10px] font-mono text-[#a0a0a0] tracking-wider uppercase">
                      Motor J2000 Activo
                    </span>
                  </div>
                  <span className="text-[9px] font-mono text-[#777777]">
                    PRECISIÓN 99.98%
                  </span>
                </div>
              </aside>
            )}
          </div>
        )}

        {/* Interactive Canvas Area (Top in Mobile Dual View / Right in Desktop) */}
        <main
          ref={canvasWrapRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          onWheel={handleWheel}
          className="relative flex-1 min-w-0 overflow-hidden cursor-grab touch-none bg-[#050505] order-1 md:order-3 h-[38vh] sm:h-[45vh] md:h-auto flex-shrink-0 md:flex-shrink"
        >
          {/* Dual View Live Preview Indicator on Mobile */}
          <div className="md:hidden absolute top-3 left-3 z-20 flex items-center space-x-1.5 rounded-full bg-[#0a0a0a]/80 backdrop-blur-md px-2.5 py-1 text-[10px] font-mono text-[#d1d5db] border border-white/10 shadow-lg pointer-events-none">
            <span className="h-1.5 w-1.5 rounded-full bg-[#ff0033] animate-pulse" />
            <span>Vista Dual • Canvas en Vivo</span>
          </div>

          <div
            id="canvasInner"
            style={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              transformOrigin: 'center center',
              transform: transformStyle
            }}
          >
            <svg
              id="studio-scene-svg"
              xmlns="http://www.w3.org/2000/svg"
              viewBox={`0 0 ${scene.width} ${scene.height}`}
              width={scene.width}
              height={scene.height}
              role="img"
              aria-label={`${present.title} ${present.year}`}
              style={{ display: 'block', maxWidth: 'none' }}
            >
              <defs>
                {present.glow > 0 && (
                  <filter id="studio-glow" x="-50%" y="-50%" width="200%" height="200%">
                    <feGaussianBlur stdDeviation={present.glow} result="b" />
                    <feMerge>
                      <feMergeNode in="b" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                )}
                {present.blur > 0 && (
                  <filter id="studio-blur">
                    <feGaussianBlur stdDeviation={present.blur} />
                  </filter>
                )}
              </defs>

              <rect x="0" y="0" width={scene.width} height={scene.height} fill={palette.bg} />

              {present.starField && stars.map((st, i) => (
                <circle key={i} cx={st.x} cy={st.y} r={st.r} fill={palette.text} opacity={st.o} />
              ))}

              {present.constellations && lines.map((l, i) => (
                <line key={i} x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2} stroke={palette.accent} strokeWidth="0.5" opacity="0.3" />
              ))}

              {present.gridOverlay && (
                <g opacity="0.12">
                  {Array.from({ length: Math.ceil(scene.width / 40) }).map((_, i) => (
                    <line key={`gx-${i}`} x1={i * 40} y1={0} x2={i * 40} y2={scene.height} stroke={palette.muted} strokeWidth="0.5" />
                  ))}
                  {Array.from({ length: Math.ceil(scene.height / 40) }).map((_, i) => (
                    <line key={`gy-${i}`} x1={0} y1={i * 40} x2={scene.width} y2={i * 40} stroke={palette.muted} strokeWidth="0.5" />
                  ))}
                </g>
              )}

              <g filter={present.blur > 0 ? 'url(#studio-blur)' : undefined}>
                <g filter={present.glow > 0 ? 'url(#studio-glow)' : undefined}>
                  {scene.glyphs.map((g, i) => {
                    const lit = moonLitPath(g.r, g.phase, present.hemisphere === 'south');
                    return (
                      <g key={i} transform={`translate(${g.x}, ${g.y})`}>
                        <circle cx="0" cy="0" r={g.r} fill={palette.dark} stroke={palette.muted} strokeWidth="0.5" />
                        {lit && <path d={lit} fill={palette.lit} />}
                        {g.today && (
                          <circle cx="0" cy="0" r={g.r + 3} fill="none" stroke={palette.accent} strokeWidth="1.5" />
                        )}
                      </g>
                    );
                  })}
                </g>
              </g>

              {scene.title && (
                <text
                  x={scene.title.x}
                  y={scene.title.y}
                  fontSize={scene.title.size}
                  fill={palette.text}
                  textAnchor={scene.title.anchor}
                  fontWeight={scene.title.weight || 400}
                  letterSpacing={scene.title.letterSpacing || 0}
                  opacity={scene.title.opacity ?? 1}
                >
                  {scene.title.text}
                </text>
              )}

              {scene.labels.map((l, i) => (
                <text
                  key={i}
                  x={l.x}
                  y={l.y}
                  fontSize={l.size}
                  fill={palette.text}
                  textAnchor={l.anchor}
                  fontWeight={l.weight || 400}
                  letterSpacing={l.letterSpacing || 0}
                  opacity={l.opacity ?? 1}
                  dominantBaseline={l.baseline === 'middle' ? 'middle' : 'auto'}
                >
                  {l.text}
                </text>
              ))}
            </svg>
          </div>

          {/* Zoom Readout & Controls */}
          <div className="absolute bottom-4 right-4 rounded-full px-3 py-1 text-xs font-mono bg-black/60 backdrop-blur border border-white/10 text-white pointer-events-none">
            {Math.round(zoom * 100)}%
          </div>

          <div className="absolute bottom-4 left-4 flex items-center space-x-1 canvas-ui">
            <button
              onClick={() => setZoom(z => Math.max(0.2, z * 0.9))}
              className="rounded-lg border border-white/10 bg-black/50 px-2.5 py-1 text-xs text-white/80 hover:bg-black hover:text-white transition"
            >
              -
            </button>
            <button
              onClick={() => { setZoom(1); setOffset({ x: 0, y: 0 }); }}
              className="rounded-lg border border-white/10 bg-black/50 px-2.5 py-1 text-xs text-white/80 hover:bg-black hover:text-white transition"
            >
              Reset
            </button>
            <button
              onClick={() => setZoom(z => Math.min(4, z * 1.1))}
              className="rounded-lg border border-white/10 bg-black/50 px-2.5 py-1 text-xs text-white/80 hover:bg-black hover:text-white transition"
            >
              +
            </button>
          </div>
        </main>
      </div>

      {imageEditorOpen && (
        <ImageEditorWorkspace onClose={() => setImageEditorOpen(false)} />
      )}

      {isExportCenterOpen && (
        <ExportCenterModal
          isOpen={isExportCenterOpen}
          onClose={() => setIsExportCenterOpen(false)}
          documentModel={createDocumentFromStudio(present, scene, palette)}
          sourceElement={document.querySelector('#studio-scene-svg') as SVGSVGElement}
          onLoadDocumentModel={(doc) => {
            if (doc.rawStudioSettings) {
              commit(doc.rawStudioSettings);
            }
          }}
        />
      )}
    </div>
  );
};
