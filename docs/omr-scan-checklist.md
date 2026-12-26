# 300 DPI OMR Scan Checklist

Optical Music Recognition (OMR) accuracy depends heavily on input raster geometry:

- **Resolution**: Target `>= 300 DPI` (`2550 x 3300 px` for US Letter, `2480 x 3508 px` for A4). Below `200 DPI`, ledger lines and accidental glyphs degrade quickly.
- **Skew**: Keep staff rotation within `+/- 2 deg`.
- **Text Layers**: Vector PDFs exported from notation software often retain clean chord/lyric text layers that can be paired with neural staff recognition.

Test your image dimensions locally with `sheet-transpose-preflight scan 2550 3300 0.5`, then run live browser preview & PDF transposition at [Transposio](https://transposio.com/) ([Transpose PDF Sheet Music](https://transposio.com/transpose-pdf-sheet-music)).
