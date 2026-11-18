# The Mending Room

A static, dependency-free stitching prototype with 365 patches and three threads per patch. Open `prototype.html` or use the Little Game Lab hub.

Select a thread, then click, touch-drag, or use keyboard Enter/Space to move orthogonally between holes. Each thread connects its filled letter to the outlined matching letter using exactly its stitch budget. Every hole must be visited; threads cannot share holes or cross. Click an earlier hole to unpick. Undo and restart are reversible.

Finished patches add their actual route drawings to the little quilt. Current routes and completed patches save in local browser storage. Sound is optional and off initially. No timer, scoring, accounts, or daily reset.

Run `node mending-room/verify.cjs` to check route validity, complete coverage, collision rejection, length limits, unpicking, and saved-state validation. Puzzles accept any valid solution; uniqueness is not required. Cloth texture generated with OpenAI imagegen.


## A year of mending

Choose any of 365 patches with the selector or previous/next buttons. The bank mixes 4×4 and 5×5 patches. All are available immediately; there is no daily lock or timer. Each keeps its own saved stitches. The quilt shows recent completed patches and nearby patches so it stays compact.

The original three puzzle IDs and routes are unchanged. New puzzles are generated from randomized full-grid walks split into three threads. An offline equivalence check removes endpoint/length layouts equivalent under rotation, reflection, thread relabelling, or endpoint reversal. Multiple valid solutions remain welcome; this is not a uniqueness guarantee.

Run `node mending-room/generate-puzzles.cjs` to reproduce the bank with its fixed seed. Preserve the published bank's IDs, routes, and ordering to retain player progress. `original-patches.cjs` retains the original prototypes.
