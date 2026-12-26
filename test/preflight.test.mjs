import test from 'node:test';
import assert from 'node:assert/strict';
import { checkScanReadiness, planInstrumentPart, planTransposition } from '../src/theory.mjs';
import { inspectMidiBuffer, inspectMusicXml } from '../src/inspector.mjs';

test('planTransposition avoids 7-sharp C# major by preferring Db major', () => {
  const res = planTransposition('C', 1);
  assert.equal(res.targetKey, 'Db');
  assert.equal(res.fifths, -5);
  assert.equal(res.accidentalType, 'flats');
});

test('planTransposition handles minor keys across octave wrap', () => {
  const res = planTransposition('Am', -3);
  assert.equal(res.targetKey, 'F#m');
  assert.equal(res.fifths, 3);
});

test('planInstrumentPart transposes concert Bb to written C for Bb Trumpet', () => {
  const res = planInstrumentPart('Bb', 'bb_trumpet');
  assert.equal(res.writtenKey, 'C');
  assert.equal(res.writtenMinusConcertSemitones, 2);
});

test('planInstrumentPart transposes concert C to written A for Eb Alto Saxophone', () => {
  const res = planInstrumentPart('C', 'eb_alto_sax');
  assert.equal(res.writtenKey, 'A');
  assert.equal(res.fifths, 3);
});

test('inspectMusicXml detects key signature, chords, and lyrics', () => {
  const xml = '<score-partwise><part-list><score-part id="P1"/></part-list><part id="P1"><measure number="1"><attributes><key><fifths>-2</fifths></key><clef><sign>G</sign></clef></attributes><harmony><root><root-step>B</root-step></root></harmony><note><lyric><text>Sing</text></lyric></note></measure></part></score-partwise>';
  const res = inspectMusicXml(xml);
  assert.equal(res.partCount, 1);
  assert.deepEqual(res.fifths, [-2]);
  assert.equal(res.hasHarmony, true);
  assert.equal(res.hasLyrics, true);
});

test('inspectMidiBuffer detects GM percussion channel 10 and warns', () => {
  const header = Buffer.from([0x4d, 0x54, 0x68, 0x64, 0, 0, 0, 6, 0, 1, 0, 1, 0x01, 0xe0]);
  const track = Buffer.from([0x4d, 0x54, 0x72, 0x6b, 0, 0, 0, 8, 0x00, 0x99, 0x24, 0x64, 0x00, 0xff, 0x2f, 0x00]);
  const res = inspectMidiBuffer(Buffer.concat([header, track]));
  assert.equal(res.trackCount, 1);
  assert.equal(res.hasDrumChannel10, true);
  assert.equal(res.warnings.length, 1);
});

test('checkScanReadiness flags sub-200 DPI scans', () => {
  const low = checkScanReadiness({ widthPx: 1200, heightPx: 1550, skewDeg: 3.5 });
  assert.equal(low.grade, 'low-resolution');
  assert.equal(low.warnings.length, 2);
  const ok = checkScanReadiness({ widthPx: 2550, heightPx: 3300, skewDeg: 0.4 });
  assert.equal(ok.grade, 'optimal');
});
