# C Programming Knowledge Base — repaired build

This source package repairs the runtime/search failures in the supplied project and upgrades the homepage into a denser C learning dashboard.

## Run on Windows

From this folder:

```cmd
npm install
npm run build
npm run dev
```

Open the exact Local URL printed by Vite.

## Verify manually

1. Homepage renders visible content.
2. Search `Pointers`, `malloc`, `int **`, `recursion`, `printf`, `segmentation fault`.
3. Open multiple search results.
4. Test header suggestions by typing `poi`.
5. Press Ctrl+K.
6. Open Explore, A-Z Index, Programs.
7. Refresh a topic URL directly and confirm it still resolves.

## Major repairs

- Single BrowserRouter only (main.jsx).
- Search index bundled through Vite instead of fetched from a broken runtime URL.
- Search results ReferenceError fixed.
- Suggestion button React crash fixed.
- Recent-search stale-state bug fixed.
- Homepage search made functional.
- Search results navigate through indexed routes.
- All indexed routes resolve back to their topic records.
- Programs route added.
- Homepage redesigned around learning path, search, core concepts, and knowledge-base stats.
