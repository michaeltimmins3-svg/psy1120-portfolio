/* ==========================================================================
   Spot the slop: the image pairs.
   One entry per pair, 1 to 8 pairs. To add a pair:
     1. Put the two images in images/, e.g. spot-04-a.jpg and spot-04-b.jpg.
     2. Add one line below, with a comma after the previous line.
   Fields:
     a, b   paths to the two images (shown as Image A and Image B)
     ai     "a" or "b": which image is the AI one. Only use pairs where a
            disclosure label or a known source settles it.
     note   shown after Reveal: what settles it
     altA, altB   optional alt text for each image
   ========================================================================== */
window.SPOT_PAIRS = [
  { a: "images/spot-01-a.jpg", b: "images/spot-01-b.jpg", ai: "b", note: "[Write here: what settles pair 1]" },
  { a: "images/spot-02-a.jpg", b: "images/spot-02-b.jpg", ai: "a", note: "[Write here: what settles pair 2]" },
  { a: "images/spot-03-a.jpg", b: "images/spot-03-b.jpg", ai: "b", note: "[Write here: what settles pair 3]" }
];
