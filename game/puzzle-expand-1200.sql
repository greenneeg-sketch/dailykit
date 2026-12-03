-- 2026-12-03 applied as migration puzzle_expand_1200
alter table public.dk_puzzle_sessions drop constraint dk_puzzle_sessions_level_check;
alter table public.dk_puzzle_sessions add constraint dk_puzzle_sessions_level_check check(level between 1 and 1200);
alter table public.dk_puzzle_scores drop constraint dk_puzzle_scores_level_check;
alter table public.dk_puzzle_scores add constraint dk_puzzle_scores_level_check check(level between 1 and 1200);
