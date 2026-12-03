# Bubble impacts, ice obstacles and board shapes — 2026-10-27

## Product changes
- Characters squeeze, inflate, then pop with coloured bubble rings and round droplets. Ice cells shatter into blue/white crystal fragments. Original synthesised sound adds short popping transients and glass-like ice tones. Existing audio opt-in and reduced-motion preferences remain.
- Former dust goals/cells are now labelled Ice / 얼음 with a translucent faceted blue cage, visible cracks and bright edge highlights. Locks use warm gold padlocks and metal bands. New boards place ice and locks on separate cells. Ice still clears on its cell; locks open from an adjacent clear, keeping the previous gameplay distinction.
- Ten layouts: square, corner garden, cross, diamond, courtyard, hourglass, stepped drawer, ring corridor, butterfly and twin bridges. First six introductory stages remain square; later chapters rotate shapes. Inactive cells are real holes: no swaps, matches, drops, special-item spawns, booster targets or obstacles there. Gravity settles each uninterrupted column segment independently.
- Collection, ice/lock counts, score goals and moves scale to playable area. Ring layouts receive an extra reduction after initial solver checks found several overly demanding goals. No claim that every random seed is winnable or that greedy solver outcomes predict human success rates.

## Compatibility and ranking
- New games use rules 3 and server-issued `r3.` capabilities. Token hash is checked before engine selection.
- Frozen `puzzle-v2-core.js` exactly matches the former live rule-2 engine, with only its browser export renamed. The existing legacy rule-1 core remains. Active old online/offline boards, pending uploads and completed progress retain original rules/specs; inventory counts remain intact.
- Edge `dailykit-puzzle` version 6 uses all three engines. Existing custom device/session authentication, rate limits and database permissions remain; no schema, RLS or account changes.
- Cache v82 precaches frozen core and new ice/lock assets. All four local browser QA fixtures were removed before packaging.

## Verification
- Initial 1,800 seeded games across all 600 stages: 47,405 valid turns and 3,582,348 fall records; stable/playable boards, deterministic results, no occupied holes, no old tile crossing a hole. Ring-only rerun after balancing.
- Winning replays retained/reverified for every advanced stage 121–600 in `game/puzzle-expansion-600-balance.json`, marked rules 3. These are examples of solvable boards, not guarantees for every seed.
- Persistent DOM/animation tests across all nine cutout layouts; 64 retained cell and art nodes after swaps, correct colours/assets, hidden disabled holes, actual bubble and ice-shard animations. Browser desktop bomb clear preserves all art nodes and holes; 375px/640px frames have zero horizontal overflow.
- Existing special-combo, inventory/atomic-save, expansion/resume, UI, audio and ranking tests pass. Old rule-1 and rule-2 seeded replay comparisons cover all 600 stages.
- Live API checks cover old rule versions, new shaped stages, computed score/stars, idempotent finish, invalid/tampered capabilities and rejected unfinished runs. Generated QA players/sessions/scores are removed by exact generated player hash.

Build: `build_puzzle.py` includes frozen rule-2 script and new copy; runtime core/UI/CSS/audio are maintained directly in dist. No native Expo binary was built by this web/PWA update.
