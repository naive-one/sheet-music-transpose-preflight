// Zero-dependency MusicXML and Standard MIDI File (SMF) preflight inspector.

export function inspectMusicXml(xmlText) {
  const text = String(xmlText || '');
  if (!text.includes('<score-partwise') && !text.includes('<score-timewise')) {
    throw new Error('Input does not look like a MusicXML score (<score-partwise> or <score-timewise> missing).');
  }
  const partCount = (text.match(/<score-part\b/g) || []).length;
  const measureCount = (text.match(/<measure\b/g) || []).length;
  const fifthsMatches = [...text.matchAll(/<fifths>\s*(-?\d+)\s*<\/fifths>/g)].map((m) => Number(m[1]));
  const clefMatches = [...text.matchAll(/<sign>\s*([A-Za-z]+)\s*<\/sign>/g)].map((m) => m[1]);
  const hasHarmony = /<harmony\b/.test(text);
  const hasLyrics = /<lyric\b/.test(text);
  const hasTransposedPart = /<transpose\b/.test(text);
  const warnings = [];
  if (fifthsMatches.length > 1 && new Set(fifthsMatches).size > 1) {
    warnings.push('Multiple key signatures detected (key changes or transposing instruments); transpose each section preserving relative fifths.');
  }
  if (hasHarmony) {
    warnings.push('Chord symbols (<harmony>) detected; ensure both <root-step>/<root-alter> and <bass-step> transpose alongside notes.');
  }
  return {
    format: text.includes('<score-timewise') ? 'musicxml-timewise' : 'musicxml-partwise',
    partCount,
    measureCount,
    fifths: [...new Set(fifthsMatches)],
    clefs: [...new Set(clefMatches)],
    hasHarmony,
    hasLyrics,
    hasTransposedPart,
    warnings,
  };
}

export function inspectMidiBuffer(buf) {
  const bytes = Buffer.isBuffer(buf) ? buf : Buffer.from(buf);
  if (bytes.length < 14 || bytes.subarray(0, 4).toString('ascii') !== 'MThd') {
    throw new Error('Invalid Standard MIDI File: missing MThd header.');
  }
  const headerLen = bytes.readUInt32BE(4);
  const format = bytes.readUInt16BE(8);
  const trackCount = bytes.readUInt16BE(10);
  const division = bytes.readUInt16BE(12);

  // Scan track chunks for Note On events on GM percussion channel 10 (index 9 => 0x99)
  let offset = 8 + headerLen;
  let hasDrumChannel10 = false;
  let parsedTracks = 0;
  while (offset + 8 <= bytes.length) {
    const chunkId = bytes.subarray(offset, offset + 4).toString('ascii');
    const chunkLen = bytes.readUInt32BE(offset + 4);
    const chunkEnd = Math.min(bytes.length, offset + 8 + chunkLen);
    if (chunkId === 'MTrk') {
      parsedTracks += 1;
      for (let i = offset + 8; i < chunkEnd; i++) {
        if (bytes[i] === 0x99 || bytes[i] === 0x89) {
          hasDrumChannel10 = true;
          break;
        }
      }
    }
    offset = offset + 8 + chunkLen;
  }

  const warnings = [];
  if (hasDrumChannel10) {
    warnings.push('GM percussion channel 10 (0x99) detected; skip channel 10 during pitch transposition so drum kits stay mapped.');
  }
  return {
    format,
    trackCount,
    parsedTracks,
    ticksPerQuarterNote: division & 0x8000 ? null : division,
    hasDrumChannel10,
    warnings,
  };
}
