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
  { a: "images/spot-01-a.jpg", b: "images/spot-01-b.jpg", ai: "b", note: "AI image: from the restaurant's own social media. Real photo: the same dish.",
    altA: "A full breakfast on an oval plate: fried eggs, sausage, bacon, black pudding, hash brown, cherry tomatoes, beans and toast.",
    altB: "A full breakfast on an oval plate on a café table, with coffee cups and a vase of flowers behind." },
  { a: "images/spot-02-a.jpg", b: "images/spot-02-b.jpg", ai: "a", note: "AI image: from the restaurant's own social media. Real photo: the same dish.",
    altA: "Two fried eggs on diced potatoes in a black two-handled pan, set on a plate.",
    altB: "Two fried eggs with chives on diced potatoes and black pudding in a black pan." },
  { a: "images/spot-03-a.jpg", b: "images/spot-03-b.jpg", ai: "b", note: "AI image: from the restaurant's own social media. Real photo: a dish from the same restaurant.",
    altA: "Battered fish goujons with a pot of tartare sauce and chips in a metal cup, on a white plate.",
    altB: "A bowl of salad leaves with cubes of cheese and pieces of fried food, on a plate." }
];
