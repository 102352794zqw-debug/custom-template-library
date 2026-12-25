# Meow Year’s Eve

One little cat, one very heavy seven, and a New Year’s wish just for you.

[Watch the sample](preview/sample.mp4) · [Timeline](preview/timeline.png) · [Template](animation/template.json)

<img src="preview/cover.jpg" width="270" alt="A bundled-up cat holding a handwritten wish">

## Personalize

Edit [order.json](order.json) using English text. Install Python 3, Pillow with FreeType support and FFmpeg, then run `python3 render.py order.json result.mp4` from this directory.

| Field | Input | Timing |
|---|---|---|
| Greeting | greeting, required, up to 72 characters | Fades in at 11.34 s |
| From | sign, required, up to 24 characters | Fades in at 12.21 s |
| Voice message | voice, optional local audio path or null | Starts at 11.4 s. Only the first 8 seconds play. |

Use short words for best readability. The renderer wraps the greeting and reduces type size to fit. Pricing is unset.

## Layers and rights

1. Video · The supplied scene shows a cat replacing the snow digit 6 with 7, then lifting a blank sign. The year is fixed. The silent plate runs 15.1 seconds at 720 × 1280, 30 fps.
2. Lettering · The lower sign stays blank until the reveal. Each tracking entry gives the bottom center x, y and scale at the original 24 fps. The text moves with the sign. [Caveat](https://github.com/google/fonts/tree/main/ofl/caveat) is bundled under the [SIL OFL](animation/fonts/OFL.txt).
3. Audio · The original soundtrack is fixed and always included. Orders cannot mute, replace or adjust it. Optional voice messages mix over the original, lowering it during speech. The output has one AAC track. The final frame holds if needed, up to 19.4 seconds total.

The source video belongs to its respective rights holder. Confirm permission for commercial use and redistribution before release. Use only authorized recordings.
