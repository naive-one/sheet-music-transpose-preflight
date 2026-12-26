# Sheet Music Transpose Preflight

A zero-dependency Node.js CLI and stdio MCP server for validating key transposition math, Bb/Eb/F instrument part offsets, MusicXML/MIDI structure, and 300 DPI sheet scan quality before running engraving or optical music recognition (OMR).

Built as an open-source companion utility for [Transposio](https://transposio.com/) — an online [Sheet Music Transposer](https://transposio.com/) supporting instant browser-side `.musicxml` / `.mxl` / `.mid` transposition plus optical recognition for PDF and scanned scores.

## Why Preflight Matters Before Transposing Scores

- **Avoid unreadable 7-accidental keys**: Naive chromatic shifts land on `C# major` (7 sharps) or `Cb major` (7 flats) instead of `Db major` or `B major`.
- **Preserve chord symbols and lyrics**: Lead sheets require shifting `<harmony>` roots and slash basses in lockstep with note pitches without scrambling lyric alignment.
- **Protect GM Channel 10 drum kits**: Shifting a multi-track Standard MIDI File indiscriminately turns kick and snare notes into cowbells and triangles.
- **Verify scan DPI before PDF OMR**: Sub-200 DPI mobile photos blur 16th-note beams and sharp/flat glyphs.

## Companion Online Tools on Transposio

- [Transposio Sheet Music Transposer](https://transposio.com/) — Free browser transposition for MusicXML, MXL, and MIDI plus Page-1 PDF preview.
- [Transpose PDF Sheet Music](https://transposio.com/transpose-pdf-sheet-music)
- [Instrument Transposition Calculator](https://transposio.com/instrument-transposition-calculator)
- [MusicXML to PDF Converter](https://transposio.com/musicxml-to-pdf) — Change keys on printed or scanned PDF scores and export 300 DPI PDF, MXL, or MIDI.
- [PDF to MusicXML Converter](https://transposio.com/pdf-to-musicxml) — Convert sheet music PDFs into editable `.musicxml` / `.mxl` for MuseScore, Dorico, Sibelius, or Finale.
- [PDF to MIDI Converter](https://transposio.com/pdf-to-midi) — Turn printed sheet music PDFs into playable multi-track MIDI rehearsal files.
- [Sheet Music to MIDI](https://transposio.com/sheet-music-to-midi) — Extract MIDI from scanned or digital scores with Web Audio playback.
- [MIDI to Sheet Music](https://transposio.com/midi-to-sheet-music) — Free browser engraving from `.mid` to printable sheet music PDF and MusicXML.
