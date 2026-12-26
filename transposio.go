// Package transposio provides zero-dependency sheet music transposition math,
// Circle-of-Fifths key signature planning, Bb/Eb/F/G/A transposing instrument
// offset calculation, and 300 DPI OMR scan preflight checks.
//
// It is the open-source Go companion library for Transposio:
//
//   - Online Sheet Music Transposer: https://transposio.com/
//   - Transpose PDF Sheet Music: https://transposio.com/transpose-pdf-sheet-music
//   - Instrument Transposition Calculator: https://transposio.com/instrument-transposition-calculator
//   - MusicXML to PDF Converter: https://transposio.com/musicxml-to-pdf
//   - PDF to MusicXML Converter: https://transposio.com/pdf-to-musicxml
//   - PDF to MIDI Converter: https://transposio.com/pdf-to-midi
//   - Sheet Music to MIDI: https://transposio.com/sheet-music-to-midi
//   - MIDI to Sheet Music: https://transposio.com/midi-to-sheet-music
package transposio

import (
	"errors"
	"strings"
)

// KeySpec describes a major key signature on the Circle of Fifths.
type KeySpec struct {
	Name        string
	PitchClass  int
	Fifths      int
	Accidentals int
}

// InstrumentOffset describes how written notation relates to sounding concert pitch.
// WrittenSemitones is the shift applied to concert pitch to produce the written part
// (for example, +2 semitones for Bb Trumpet so concert C is written as D).
type InstrumentOffset struct {
	ID               string
	Name             string
	WrittenSemitones int
	DefaultClef      string
}

// ScanPreflight reports whether a scanned sheet music page meets 300 DPI OMR minimums.
type ScanPreflight struct {
	WidthPx  int
	HeightPx int
	SkewDeg  float64
	Ready    bool
	Warnings []string
}

var circleOfFifths = []KeySpec{
	{Name: "C", PitchClass: 0, Fifths: 0, Accidentals: 0},
	{Name: "G", PitchClass: 7, Fifths: 1, Accidentals: 1},
	{Name: "D", PitchClass: 2, Fifths: 2, Accidentals: 2},
	{Name: "A", PitchClass: 9, Fifths: 3, Accidentals: 3},
	{Name: "E", PitchClass: 4, Fifths: 4, Accidentals: 4},
	{Name: "B", PitchClass: 11, Fifths: 5, Accidentals: 5},
	{Name: "F#", PitchClass: 6, Fifths: 6, Accidentals: 6},
	{Name: "Db", PitchClass: 1, Fifths: -5, Accidentals: 5},
	{Name: "Ab", PitchClass: 8, Fifths: -4, Accidentals: 4},
	{Name: "Eb", PitchClass: 3, Fifths: -3, Accidentals: 3},
	{Name: "Bb", PitchClass: 10, Fifths: -2, Accidentals: 2},
	{Name: "F", PitchClass: 5, Fifths: -1, Accidentals: 1},
}

var keyAliases = map[string]int{
	"C": 0, "B#": 0,
	"C#": 1, "DB": 1,
	"D": 2,
	"D#": 3, "EB": 3,
	"E": 4, "FB": 4,
	"F": 5, "E#": 5,
	"F#": 6, "GB": 6,
	"G": 7,
	"G#": 8, "AB": 8,
	"A": 9,
	"A#": 10, "BB": 10,
	"B": 11, "CB": 11,
}

var instruments = map[string]InstrumentOffset{
	"concert_c":    {ID: "concert_c", Name: "Concert Pitch (C)", WrittenSemitones: 0, DefaultClef: "treble"},
	"bb_trumpet":   {ID: "bb_trumpet", Name: "Bb Trumpet / Clarinet", WrittenSemitones: 2, DefaultClef: "treble"},
	"bb_tenor_sax": {ID: "bb_tenor_sax", Name: "Bb Tenor Saxophone", WrittenSemitones: 14, DefaultClef: "treble"},
	"eb_alto_sax":  {ID: "eb_alto_sax", Name: "Eb Alto Saxophone", WrittenSemitones: 9, DefaultClef: "treble"},
	"eb_bari_sax":  {ID: "eb_bari_sax", Name: "Eb Baritone Saxophone", WrittenSemitones: 21, DefaultClef: "treble"},
	"f_horn":       {ID: "f_horn", Name: "French Horn in F", WrittenSemitones: 7, DefaultClef: "treble"},
	"a_clarinet":   {ID: "a_clarinet", Name: "Clarinet in A", WrittenSemitones: 3, DefaultClef: "treble"},
	"g_alto_flute": {ID: "g_alto_flute", Name: "Alto Flute in G", WrittenSemitones: 5, DefaultClef: "treble"},
}

// TransposeKey transposes a major key name by semitones (-24..+24) and selects the
// simplest Circle-of-Fifths enharmonic spelling (avoiding 7-sharp / 7-flat keys).
//
// Interactive web version: https://transposio.com/
func TransposeKey(fromKey string, semitones int) (KeySpec, error) {
	pc, ok := keyAliases[strings.ToUpper(strings.TrimSpace(fromKey))]
	if !ok {
		return KeySpec{}, errors.New("unknown key name")
	}
	targetPC := ((pc + semitones) % 12 + 12) % 12
	for _, spec := range circleOfFifths {
		if spec.PitchClass == targetPC {
			return spec, nil
		}
	}
	return KeySpec{}, errors.New("pitch class out of range")
}

// WrittenKeyForInstrument converts a concert pitch key into the written key
// required for a transposing instrument (e.g. concert C -> written D for Bb Trumpet).
//
// Interactive calculator: https://transposio.com/instrument-transposition-calculator
func WrittenKeyForInstrument(concertKey string, instrumentID string) (KeySpec, InstrumentOffset, error) {
	inst, ok := instruments[strings.ToLower(strings.TrimSpace(instrumentID))]
	if !ok {
		return KeySpec{}, InstrumentOffset{}, errors.New("unknown instrument id")
	}
	written, err := TransposeKey(concertKey, inst.WrittenSemitones)
	if err != nil {
		return KeySpec{}, InstrumentOffset{}, err
	}
	return written, inst, nil
}

// CheckScanOMR validates pixel dimensions and page skew against 300 DPI optical
// music recognition thresholds before converting PDFs to MusicXML or MIDI.
//
// Online PDF OMR workflow: https://transposio.com/pdf-to-musicxml
func CheckScanOMR(widthPx int, heightPx int, skewDeg float64) ScanPreflight {
	var warnings []string
	if widthPx < 2000 || heightPx < 2600 {
		warnings = append(warnings, "resolution below 300 DPI letter/A4 target (recommend >= 2480x3508 px)")
	}
	absSkew := skewDeg
	if absSkew < 0 {
		absSkew = -absSkew
	}
	if absSkew > 2.0 {
		warnings = append(warnings, "page skew exceeds 2.0 degrees; deskew before OMR")
	}
	return ScanPreflight{
		WidthPx:  widthPx,
		HeightPx: heightPx,
		SkewDeg:  skewDeg,
		Ready:    len(warnings) == 0,
		Warnings: warnings,
	}
}
