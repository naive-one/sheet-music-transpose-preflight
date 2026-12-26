#!/usr/bin/env node
import readline from 'node:readline';
import { checkScanReadiness, planInstrumentPart, planTransposition, TRANSPOSING_INSTRUMENTS } from './theory.mjs';
import { inspectMusicXml } from './inspector.mjs';

const TOOLS = [
  {
    name: 'plan_key_transposition',
    description: 'Calculate target key signature, circle-of-fifths value, and enharmonic warnings when transposing sheet music by N semitones.',
    inputSchema: {
      type: 'object',
      properties: {
        fromKey: { type: 'string', description: 'Source key such as C, Bb, F#m, Eb' },
        semitones: { type: 'integer', minimum: -24, maximum: 24 },
        preferFlats: { type: 'boolean' },
      },
      required: ['fromKey', 'semitones'],
    },
  },
  {
    name: 'plan_instrument_part',
    description: `Compute written key and clef for a transposing instrument from concert pitch (${Object.keys(TRANSPOSING_INSTRUMENTS).join(', ')}).`,
    inputSchema: {
      type: 'object',
      properties: {
        concertKey: { type: 'string' },
        instrumentId: { type: 'string', enum: Object.keys(TRANSPOSING_INSTRUMENTS) },
      },
      required: ['concertKey', 'instrumentId'],
    },
  },
  {
    name: 'inspect_musicxml_preflight',
    description: 'Inspect MusicXML text for key signatures, clefs, chord symbols (<harmony>), lyrics, and transposition flags.',
    inputSchema: {
      type: 'object',
      properties: { xmlText: { type: 'string' } },
      required: ['xmlText'],
    },
  },
  {
    name: 'check_omr_scan_readiness',
    description: 'Check whether a scanned sheet music page meets 300 DPI and +/-2 deg skew targets for optical music recognition.',
    inputSchema: {
      type: 'object',
      properties: {
        widthPx: { type: 'number' },
        heightPx: { type: 'number' },
        pageWidthInches: { type: 'number' },
        pageHeightInches: { type: 'number' },
        skewDeg: { type: 'number' },
      },
      required: ['widthPx', 'heightPx'],
    },
  },
];

function send(msg) {
  process.stdout.write(`${JSON.stringify(msg)}\n`);
}

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
rl.on('line', (line) => {
  if (!line.trim()) return;
  let req;
  try { req = JSON.parse(line); } catch { return; }
  const { id, method, params } = req;
  if (method === 'initialize') {
    return send({
      jsonrpc: '2.0',
      id,
      result: {
        protocolVersion: '2024-11-05',
        capabilities: { tools: {} },
        serverInfo: { name: 'sheet-music-transpose-preflight', version: '1.0.0' },
      },
    });
  }
  if (method === 'tools/list') {
    return send({ jsonrpc: '2.0', id, result: { tools: TOOLS } });
  }
  if (method === 'tools/call') {
    try {
      const args = params?.arguments || {};
      let data;
      if (params?.name === 'plan_key_transposition') data = planTransposition(args.fromKey, args.semitones, args);
      else if (params?.name === 'plan_instrument_part') data = planInstrumentPart(args.concertKey, args.instrumentId);
      else if (params?.name === 'inspect_musicxml_preflight') data = inspectMusicXml(args.xmlText);
      else if (params?.name === 'check_omr_scan_readiness') data = checkScanReadiness(args);
      else throw new Error(`Unknown tool: ${params?.name}`);
      return send({ jsonrpc: '2.0', id, result: { content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] } });
    } catch (err) {
      return send({ jsonrpc: '2.0', id, result: { isError: true, content: [{ type: 'text', text: err.message }] } });
    }
  }
});
