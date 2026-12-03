# Daily Kit pixel art rollout

Site/PWA only. Native mobile app sources and app-tools snapshots unchanged.

Artwork:
- /workspace/sites/haru-tools/dist/pixel-mascots/: six transparent generated PNG mascots; 50 native 64px vector sprites; pixel toolbox brand.
- /workspace/sites/haru-tools/dist/pixel-art/: generated pixel toolbox and fortune-house backdrops; six native pixel props, three Toolfolk bodies and a pixel fortune medallion.

Image tool: built-in image generation; no CLI fallback. Six mascot prompts used each original as identity reference: one transparent 16-bit low-resolution pixel sprite, original silhouette/colors/face/pose, crisp navy stepped outlines, limited 2–3 tone shading, no background/text/blur. Toolbox prompt: convert the original steampunk toolbox interior to a front-facing 16-bit room, preserve teal metal/copper rims/walnut floor and open center. Fortune prompt: a 16-bit Korean hanok fortune-house with dancheong, lattice doors, guardian dragon and dokkaebi at the sides, quiet dark center for text.

Native vector sprite and prop source: build_pixel_mascots.py, build_pixel_props.py. Distinct tool silhouettes and function glyphs are preserved in a 64px hard-cell grid. Existing mascot/art originals retained for reversibility; no raster postprocessing was used for character generation. App install PNGs are ordinary raster exports of the native brand/vector source with nearest-neighbor resizing.

Build: python3 build_pixel_props.py (also builds native mascots), python3 build.py, python3 build_en.py, python3 game/build_game.py. Generated PNG files are committed and reused.

Applied to: homepage/catalog/category icons, tool pages, tool-specific install icons and root brand/PWA icons, game mascots and retro frames/controls, Toolfolk bodies/props/room, draggable fortune banner and fortune hero background. Readable system fonts and opaque content panels retained. Stars/XP/ownership/indexes/leaderboard rules untouched.

Validation: 56 localized catalog paths, 112 direct-launch manifests, six transparent mascot PNGs, all new offline assets, core gameplay/engagement/friend sharing tests, draggable-banner/lottery/locale/core utility regressions. New vector sprites/logo inspected as raster exports. Browser/phone visual verification was unavailable.
