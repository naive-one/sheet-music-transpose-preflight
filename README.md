# Sheet Music Transpose Preflight (`CLI` + `stdio MCP Server`)

Zero-dependency Node.js CLI and Model Context Protocol (`stdio` MCP) server for **sheet music key transposition math**, **Bb/Eb/F transposing instrument offsets**, **MusicXML / Standard MIDI File (SMF) preflight**, and **300 DPI OMR scan readiness checks**.

Built as an open-source companion for [Transposio](https://transposio.com/) — an online [Sheet Music Transposer](https://transposio.com/) for PDF, scanned scores, MusicXML, MXL, and MIDI.

## Features

- **Circle-of-Fifths Key Planner**: Computes optimal target key signatures (`-24..+24` semitones) while avoiding 7-sharp / 7-flat enharmonic traps (`C -> +1 = Db` instead of `C#`).
- **Transposing Instrument Offsets**: Instant concert-to-written key and clef calculation for Bb Trumpet/Clarinet, Bb Tenor Sax, Eb Alto/Bari Sax, French Horn in F, Clarinet in A, and Alto Flute in G.
- **MusicXML & MIDI Preflight**: Detects multiple key signatures, chord symbols (`<harmony>`), lyrics (`<lyric>`), and GM percussion Channel 10 (`0x99`) so drum tracks are never transposed.
- **300 DPI OMR Scan Check**: Validates pixel dimensions and page skew before optical music recognition.
- **Zero Dependencies**: Pure Node.js (`>= 20`) ESM, MIT licensed.

## Quick Start

```bash
node src/cli.mjs key Bb 2
node src/cli.mjs instrument C eb_alto_sax
node src/cli.mjs scan 2550 3300 0.4
node --test test/*.test.mjs
```

## MCP Server Configuration (`stdio`)

```json
{
  "mcpServers": {
    "sheet-music-transpose-preflight": {
      "command": "node",
      "args": ["/path/to/sheet-music-transpose-preflight/src/mcp.mjs"]
    }
  }
}
```

## Companion Web Tools on Transposio

- [Transposio — Online Sheet Music Transposer](https://transposio.com/)
- [Transpose PDF Sheet Music](https://transposio.com/transpose-pdf-sheet-music)
- [Instrument Transposition Calculator (Bb, Eb, F, G, A)](https://transposio.com/instrument-transposition-calculator)
- [MusicXML to PDF Converter (Free Browser)](https://transposio.com/musicxml-to-pdf)
- [PDF to MusicXML Converter](https://transposio.com/pdf-to-musicxml)
- [PDF to MIDI Converter](https://transposio.com/pdf-to-midi)
- [Sheet Music to MIDI](https://transposio.com/sheet-music-to-midi)
- [MIDI to Sheet Music](https://transposio.com/midi-to-sheet-music)

## Documentation & Engineering Mirrors

- GitHub Pages Docs: https://naive-one.github.io/sheet-music-transpose-preflight/
- Read the Docs: https://sheet-music-transpose-preflight.readthedocs.io/en/latest/
- Telegraph Engineering Reference: https://telegra.ph/Sheet-Music-Transposition-Preflight-Reference-Circle-of-Fifths-BbEbF-Offsets--300-DPI-OMR-12-26
- Indie Hackers Product Page: https://www.indiehackers.com/product/transposio
- DevHunt Listing: https://devhunt.org/tool/transposio
- Website Launches Directory: https://websitelaunches.com/site/transposio.com
- Blogger Engineering Notes: https://transposio.blogspot.com/2026/12/how-circle-of-fifths-key-selection-and.html

- **Glama MCP Directory**: https://glama.ai/mcp/servers/naive-one/sheet-music-transpose-preflight
- **Mataroa Engineering Notes (Dofollow)**: https://transposionotes.mataroa.blog/blog/transposing-instrument-offsets-circle-of-fifths-keys-clean-pdfmusicxml-workflows/
- **Go Package Docs (`pkg.go.dev`, Dofollow)**: https://pkg.go.dev/github.com/naive-one/sheet-music-transpose-preflight
- **Socket Security Registry**: https://socket.dev/go/package/github.com/naive-one/sheet-music-transpose-preflight

- MCPServers.org listing: https://mcpservers.org/servers/naive-one/sheet-music-transpose-preflight
