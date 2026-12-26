#!/usr/bin/env node
import fs from 'node:fs';
import { checkScanReadiness, planInstrumentPart, planTransposition } from './theory.mjs';
import { inspectMidiBuffer, inspectMusicXml } from './inspector.mjs';

const [, , cmd, ...args] = process.argv;

function usage() {
  console.log(`sheet-transpose-preflight — Zero-dependency sheet music transposition & MusicXML/MIDI preflight CLI
Companion tool for Transposio (https://transposio.com/)

Usage:
  sheet-transpose-preflight key <fromKey> <semitones>
  sheet-transpose-preflight instrument <concertKey> <instrumentId>
  sheet-transpose-preflight scan <widthPx> <heightPx> [skewDeg]
  sheet-transpose-preflight inspect-xml <file.musicxml>
  sheet-transpose-preflight inspect-midi <file.mid>`);
}

try {
  if (cmd === 'key' && args.length >= 2) {
    console.log(JSON.stringify(planTransposition(args[0], Number(args[1])), null, 2));
  } else if (cmd === 'instrument' && args.length >= 2) {
    console.log(JSON.stringify(planInstrumentPart(args[0], args[1]), null, 2));
  } else if (cmd === 'scan' && args.length >= 2) {
    console.log(JSON.stringify(checkScanReadiness({ widthPx: Number(args[0]), heightPx: Number(args[1]), skewDeg: Number(args[2] || 0) }), null, 2));
  } else if (cmd === 'inspect-xml' && args[0]) {
    console.log(JSON.stringify(inspectMusicXml(fs.readFileSync(args[0], 'utf8')), null, 2));
  } else if (cmd === 'inspect-midi' && args[0]) {
    console.log(JSON.stringify(inspectMidiBuffer(fs.readFileSync(args[0])), null, 2));
  } else {
    usage();
    process.exit(cmd ? 1 : 0);
  }
} catch (err) {
  console.error(err.message);
  process.exit(1);
}
