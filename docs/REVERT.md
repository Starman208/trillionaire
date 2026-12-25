# Going back to an older version

`v3.6.1` is the version Tushar really liked (restore point, 25 Dec 2026). It's a git **tag**: a
permanent label on one snapshot, also on GitHub. Never move or delete it. These steps were
rehearsed in a throwaway copy on 25 Dec 2026: every game file matched and all tests passed.

1. **Save first.** The save doesn't go back with the code. If it holds a company type the old
   version doesn't know, the game **crashes**. So ask for a backup file made on the old version
   (`Backups (iPhone)/`), to restore on the phone. Extra fields from a newer version are fine.
2. `git restore --source=v3.6.1 --staged --worktree -- . ':!docs' ':!CLAUDE.md'`
   This brings back the game files only. The docs stay as they are, and nothing is erased from
   the history, so the newer version can be brought back too.
3. Set `CACHE` in `sw.js` to a **new** number, never an old one, so phones load the change.
   After v3.7 the company history may hold rocket launches (`k: 'launch'`), which v3.6.1 can't show: opening Company history
   would fail there. The backup file from step 1 avoids that too.
   After v3.9 the save may hold an **Online megastore** or a **Robotaxi company**. v3.6.1 doesn't know either, so it would crash at the
   start: only go back with a backup file made before that merger.
   After v3.10 the save may hold **new items** (cars, aircraft, yachts, homes or watches from batch 43). v3.6.1 should start, but doesn't know
   them: opening the garage, hangar and so on, the headquarters lobby or Company history with such an item in it fails, and watches can't be
   seen or sold. Sell the new items first, or use a backup file from before them. Older items are fine at any price paid.
4. Run the tests, publish, then update "Where we are" in CLAUDE.md.
