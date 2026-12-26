# Key Transposition Math & Enharmonic Selection

When transposing a score by `N` semitones (`-12` to `+12`), pitch-class arithmetic alone (`(pc + N) mod 12`) is ambiguous for six pitch classes (`Db/C#`, `Eb/D#`, `F#/Gb`, `Ab/G#`, `Bb/A#`, `B/Cb`).

## Circle-of-Fifths Minimization

`planTransposition()` resolves every target pitch class to the key signature with the fewest accidentals (`<= 6`):

| Pitch Class | Major Key | Fifths | Minor Key | Fifths |
| :---: | :---: | :---: | :---: | :---: |
| 1 | `Db` (not `C#`) | `-5` | `C#m` | `+4` |
| 3 | `Eb` | `-3` | `Ebm` | `-6` |
| 6 | `F#` (or `Gb` with `preferFlats`) | `+6 / -6` | `F#m` | `+3` |
| 8 | `Ab` | `-4` | `G#m` | `+5` |
| 10 | `Bb` | `-2` | `Bbm` | `-5` |

To preview engraved SVG scores and listen to real-time transposed playback in the browser, use [Transposio](https://transposio.com/) or the dedicated [Transpose PDF Sheet Music](https://transposio.com/transpose-pdf-sheet-music) workflow.
