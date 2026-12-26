# MusicXML & Standard MIDI File Preflight

## MusicXML Checklist

1. **Key changes (`<fifths>`)**: Multi-section scores can contain mid-piece modulations; transpose every `<key>` element by the same fifths delta.
2. **Chord symbols (`<harmony>`)**: Shift `<root-step>` / `<root-alter>` and slash `<bass-step>` / `<bass-alter>` together with pitched notes.
3. **Lyrics (`<lyric>`)**: Keep syllabic tags attached to their original note elements during re-engraving.

## Standard MIDI File (SMF) Checklist

1. **Skip GM Channel 10 (`0x99`)**: Percussion notes represent drum kit instruments, not harmonic pitches.
2. **Quantize for engraving**: When converting `.mid` back to readable notation via [MIDI to Sheet Music](https://transposio.com/midi-to-sheet-music) or generating practice audio with [PDF to MIDI](https://transposio.com/pdf-to-midi) and [Sheet Music to MIDI](https://transposio.com/sheet-music-to-midi), keep track separation clean.
