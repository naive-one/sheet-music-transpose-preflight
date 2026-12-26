// Zero-dependency sheet music transposition math & instrument offset planner.

const MAJOR_BY_FIFTHS = new Map([
  [-7, 'Cb'], [-6, 'Gb'], [-5, 'Db'], [-4, 'Ab'], [-3, 'Eb'], [-2, 'Bb'], [-1, 'F'],
  [0, 'C'], [1, 'G'], [2, 'D'], [3, 'A'], [4, 'E'], [5, 'B'], [6, 'F#'], [7, 'C#'],
]);

const MINOR_BY_FIFTHS = new Map([
  [-7, 'Abm'], [-6, 'Ebm'], [-5, 'Bbm'], [-4, 'Fm'], [-3, 'Cm'], [-2, 'Gm'], [-1, 'Dm'],
  [0, 'Am'], [1, 'Em'], [2, 'Bm'], [3, 'F#m'], [4, 'C#m'], [5, 'G#m'], [6, 'D#m'], [7, 'A#m'],
]);

const PC_BY_KEY = {
  C: 0, 'B#': 0, Db: 1, 'C#': 1, D: 2, Eb: 3, 'D#': 3, E: 4, Fb: 4,
  F: 5, 'E#': 5, 'F#': 6, Gb: 6, G: 7, Ab: 8, 'G#': 8, A: 9, Bb: 10, 'A#': 10, B: 11, Cb: 11,
};

// Preferred enharmonic fifths per pitch class for major (minimizes accidentals <= 6)
const PREFERRED_MAJOR_FIFTHS = {
  0: 0,   // C (0)
  1: -5,  // Db (-5 flats vs C# +7 sharps)
  2: 2,   // D (+2)
  3: -3,  // Eb (-3)
  4: 4,   // E (+4)
  5: -1,  // F (-1)
  6: 6,   // F# (+6) or Gb (-6)
  7: 1,   // G (+1)
  8: -4,  // Ab (-4)
  9: 3,   // A (+3)
  10: -2, // Bb (-2)
  11: 5,  // B (+5)
};

// Preferred enharmonic fifths for minor (relative major = pc + 3)
const PREFERRED_MINOR_FIFTHS = {
  9: 0,   // Am
  10: -5, // Bbm
  11: 2,  // Bm
  0: -3,  // Cm
  1: 4,   // C#m
  2: -1,  // Dm
  3: -6,  // Ebm
  4: 1,   // Em
  5: -4,  // Fm
  6: 3,   // F#m
  7: -2,  // Gm
  8: 5,   // G#m
};

export const TRANSPOSING_INSTRUMENTS = {
  concert: { name: 'Concert Pitch (Piano / Flute / Violin / Voice)', writtenMinusConcert: 0, clef: 'treble' },
  bb_trumpet: { name: 'Bb Trumpet / Clarinet', writtenMinusConcert: 2, clef: 'treble' },
  bb_tenor_sax: { name: 'Bb Tenor Saxophone', writtenMinusConcert: 14, clef: 'treble' },
  bb_bass_clarinet: { name: 'Bb Bass Clarinet', writtenMinusConcert: 14, clef: 'treble' },
  eb_alto_sax: { name: 'Eb Alto Saxophone', writtenMinusConcert: 9, clef: 'treble' },
  eb_bari_sax: { name: 'Eb Baritone Saxophone', writtenMinusConcert: 21, clef: 'treble' },
  f_horn: { name: 'French Horn in F', writtenMinusConcert: 7, clef: 'treble' },
  a_clarinet: { name: 'Clarinet in A', writtenMinusConcert: 3, clef: 'treble' },
  g_alto_flute: { name: 'Alto Flute in G', writtenMinusConcert: 5, clef: 'treble' },
  bass_voice_cello: { name: 'Cello / Trombone / Bassoon (Concert Bass)', writtenMinusConcert: 0, clef: 'bass' },
};

export function normalizeKey(raw) {
  const s = String(raw || '').trim().replace(/♭/g, 'b').replace(/♯/g, '#');
  const m = s.match(/^([A-Ga-g])([#b]?)\s*(m|min|minor|maj|major)?$/i);
  if (!m) throw new Error(`Unsupported key signature: ${raw}`);
  const root = m[1].toUpperCase() + (m[2] || '');
  const mode = m[3] && /^m(in|inor)?$/i.test(m[3]) ? 'minor' : 'major';
  const pc = PC_BY_KEY[root];
  if (pc === undefined) throw new Error(`Unknown pitch class: ${root}`);
  return { root, mode, pc };
}

export function planTransposition(fromKey, semitones, { preferFlats = false } = {}) {
  const parsed = normalizeKey(fromKey);
  const delta = Number(semitones);
  if (!Number.isInteger(delta) || delta < -24 || delta > 24) {
    throw new Error('semitones must be an integer in [-24, 24]');
  }
  const targetPc = ((parsed.pc + delta) % 12 + 12) % 12;
  let fifths = parsed.mode === 'minor' ? PREFERRED_MINOR_FIFTHS[targetPc] : PREFERRED_MAJOR_FIFTHS[targetPc];
  if (preferFlats && targetPc === 6 && parsed.mode === 'major') fifths = -6;
  if (preferFlats && targetPc === 11 && parsed.mode === 'major') fifths = -7;
  const targetKey = parsed.mode === 'minor' ? MINOR_BY_FIFTHS.get(fifths) : MAJOR_BY_FIFTHS.get(fifths);
  const accidentalCount = Math.abs(fifths);
  const accidentalType = fifths === 0 ? 'natural' : fifths > 0 ? 'sharps' : 'flats';
  const warnings = [];
  if (accidentalCount >= 6) {
    warnings.push(`Target key ${targetKey} uses ${accidentalCount} ${accidentalType}; consider enharmonic simplification for sight-reading.`);
  }
  return {
    fromKey: parsed.mode === 'minor' ? `${parsed.root}m` : parsed.root,
    semitones: delta,
    targetKey,
    mode: parsed.mode,
    fifths,
    accidentalCount,
    accidentalType,
    warnings,
  };
}

export function planInstrumentPart(concertKey, instrumentId) {
  const inst = TRANSPOSING_INSTRUMENTS[instrumentId];
  if (!inst) {
    throw new Error(`Unknown instrument "${instrumentId}". Supported: ${Object.keys(TRANSPOSING_INSTRUMENTS).join(', ')}`);
  }
  const semitones = inst.writtenMinusConcert;
  const transposed = planTransposition(concertKey, semitones);
  return {
    instrument: inst.name,
    instrumentId,
    recommendedClef: inst.clef,
    concertKey: transposed.fromKey,
    writtenKey: transposed.targetKey,
    writtenMinusConcertSemitones: semitones,
    fifths: transposed.fifths,
    accidentalSummary: transposed.accidentalCount === 0 ? '0 accidentals' : `${transposed.accidentalCount} ${transposed.accidentalType}`,
    warnings: transposed.warnings,
  };
}

export function checkScanReadiness({ widthPx, heightPx, pageWidthInches = 8.5, pageHeightInches = 11, skewDeg = 0 }) {
  const dpiX = Number(widthPx) / Number(pageWidthInches);
  const dpiY = Number(heightPx) / Number(pageHeightInches);
  const effectiveDpi = Math.round(Math.min(dpiX, dpiY));
  const warnings = [];
  if (effectiveDpi < 200) {
    warnings.push(`Effective DPI (${effectiveDpi}) is below 200 DPI; small 16th-note beams and sharp/flat accidentals will blur during OMR.`);
  } else if (effectiveDpi < 300) {
    warnings.push(`Effective DPI (${effectiveDpi}) is usable but below the 300 DPI OMR benchmark.`);
  }
  if (Math.abs(Number(skewDeg)) > 2) {
    warnings.push(`Page skew (${skewDeg} deg) exceeds +/-2 deg; deskew before optical music recognition.`);
  }
  return {
    effectiveDpi,
    dpiX: Math.round(dpiX),
    dpiY: Math.round(dpiY),
    grade: effectiveDpi >= 300 && Math.abs(skewDeg) <= 2 ? 'optimal' : effectiveDpi >= 200 ? 'acceptable' : 'low-resolution',
    warnings,
  };
}
