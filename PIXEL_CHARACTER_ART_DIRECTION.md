# Daily Kit pixel characters · v2

The 57 tool characters share an authored 96 × 96 integer grid. The artwork lives in `dist/pixel-mascots/v2/`; `manifest.json` records identity, palette, pixel count and source hash. No gradients, fractional coordinates, smoothing, blur or filter effects are used. Each material has five discrete tones with a top-left highlight and lower-right shadow.

The palette uses cream paper, sage enamel, weathered brass, dusty blue and restrained rose/lavender. Tool shapes remain the main silhouette; faces are inset into the tool instead of placed over a large identical function badge. Details include clock ticks and bells, coin milling and a compound-growth sprout, a folded page corner, pencil facets and ferrule, calendar binding rings, a moon ornament, robot panel seams, calculator keys and a safe's hinges/dial. Small function marks stay secondary.

Website cards, category entry points, bilingual tool registries, arcade missions, collected residents and installed tool shortcuts use the same set. Existing mascot PNGs stay available but aren't used for those live character placements. The original main logo, lottery shortcut banner, room furniture/backgrounds, game mechanics, scores, XP, ownership and saved room positions are preserved.

The sprite engine is `build_pixel_characters_v2.py`. Rebuild with `python build_pixel_characters_v2.py`; retained page generators already target the v2 directory. The old one-time `apply_pixel_characters_v2.py` migration is historical; do not run it over the split-palette output. `build_tool_shortcuts.py` rasterizes the integer rectangles without antialiasing, then builds 180/192/512 install icons. The service worker precaches all 57 sprites.

QA: inspected a full character contact sheet and the eight core game residents. Verified both language registries resolve to valid sprites, all SVG rects remain on-grid/in-bounds, all 171 installed tool icons have correct dimensions, all sprites are precached, and existing game/search/room-layout/interaction/market regression checks pass. Browser visual QA was unavailable because this managed environment does not provide control-browser. `lineup.png` is a rendered artwork preview, not a screenshot of a browser.


## Palette separation and image path repair
- Game/room assets remain in v2 with their original warm, muted palette.
- Tool/UI assets use v2-ui: neutral white paper, navy outlines, sky blue, clean mint, pink/lavender and limited yellow only for gold/coin materials. `build_tool_character_colors.py` creates this edition without changing game SVGs. Installed tool icons follow this UI set.
- Corrected every dynamic game portrait, room-resident, picker and collection path to v2. The previous migration changed asset filenames but missed HTML string prefixes; several filenames therefore resolved under the wrong directory. Regression check now validates the dynamic prefix and every referenced game sprite.
