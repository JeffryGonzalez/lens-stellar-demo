# Demo

Showing both Stellar Devtools and msw-lens. Three scenes, each with a thing to land.

## Thesis

- **Scene 1**: Devtools that the AI can read. Your app's runtime is an artifact you can hand to a coding assistant.
- **Scene 2**: Mocks aren't a chore — they're a contract. Generate them, generate *things from* them.
- **Scene 3**: The frontend doesn't have to wait for the backend. UI-first is a real workflow when your tools support it.

---

## Scene 1 — Stellar Devtools

**Start state:** the `/forum` app hitting the real JSONPlaceholder API. No MSW, no lens, no Stellar. Threads tab present.

**Beats:**
1. Run the app, walk the four pages (Posts, Users, Comments, Threads). "Three stores, one joined view."
2. Wire Stellar in live:
   - `provideStellar(withHttpTrafficMonitoring())` in `app.config.ts`
   - `<stellar-overlay />` in `app.ts`
   - `withStellarDevtools(name, { description, sourceHint })` on each store
3. Open the overlay. Walk the panes — state, history, diffs.
4. Navigate to Threads — three parallel HTTP requests, three state-snapshots, three lanes lighting up at once. *This is the moment.*
5. Hit "Copy for AI" on a recording. Paste into a chat. Show the AI reads the causal graph and can reason about it.

**Land:** Your runtime is now a portable artifact. The thing the AI used to have to guess at — what state did your app land in, in what order, in response to what — is now exportable.

---

## Scene 2 — msw-Lens

**Cliffhanger from Scene 1:** all of that was hitting the real API. What if it went down? What if you wanted to test the empty state, the slow state, the 500?

**Beats:**
1. Run `npm run lens:context -- src/app/forum/posts/posts.ts`. Show the generated prompt.
2. Hand the prompt to an AI. Get back: manifest, handler, registration.
3. Drop them in. `npm run lens:watch`. Switch scenarios — empty, slow, server-error. UI updates via Vite HMR with no refresh.
4. **Bridge back to Stellar:** switch a scenario, watch the Stellar overlay show the new state arriving, with HTTP causality showing the mocked response. Two tools, same surface.
5. Pivot to the contract angle: the YAML is now a portable spec. With the same artifact:
   - Generate Playwright tests (one per scenario, the description is already the assertion)
   - Generate the real API
   - Hand to a backend team as a "definition of done"

**Land:** Mocks aren't an afterthought. They're a contract that other artifacts can be generated from. The YAML descriptions written for *consumers* (UI behavior, not data shape) are what makes that composability work.

**Open prompt fix:** the bypass scenario — letting `active-scenarios.ts` mark an endpoint as pass-through so it hits the real API. *(In progress, the other AI is on it.)*

---

## Scene 3 — UI-First / "API Doesn't Exist Yet"

**Pivot from Scene 2:** everything so far was reactive — we had an API and built mocks against it. The contract artifact is what unlocks the inverse: build mocks first, design the UI against them, hand the contract to backend.

**New route: `/watchlist`** (Twin Peaks snobbery encouraged in the typical fixture.)

**Architecture (one store, two endpoints — the lesson from the forum):**
- Single `watchlistStore`
- Two collections internally: shows, episodes
- Computed view: `shows()` joined with episodes-by-showId
- Mutations: `addShow()`, `markEpisodeWatched()`

**Pre-baked race condition:** episodes can resolve before shows. With both fast: invisible. With episodes:fast + shows:slow → episodes briefly orphaned ("Unknown show"), then resolve when shows arrive.

**Loading hierarchy** (the better-than-forum thing):
- Shows is the load gate. Until it arrives, render skeleton cards.
- Episodes are progressive enhancement. Show titles render immediately; episode counts fill in async.
- Mutations: optimistic, with a Stellar-visible state transition before the response lands.

**Beats:**
1. Mention: this API doesn't exist yet. We're building the UI against the contract.
2. Walk the page. Show typical render.
3. Switch shows to slow → see the skeleton-then-fill behavior.
4. Switch shows:fast + episodes:slow → see the orphaned-episodes race. Stellar's recording shows which fetch landed first.
5. Add a show via the mutation. Show the optimistic update in Stellar (state changes before the HTTP response lands).
6. Mark an episode watched. Same — optimistic, then confirmed.

**Land:** This is what UI-first looks like when the tooling supports it. The frontend isn't blocked. The contract is real. When the backend ships, lens flips endpoints to pass-through one at a time and you find out what's wrong while there's still time to fix it.

---

## Pre-record reset checklist

Before recording, revert these to "no Stellar, no MSW" so Scene 1 starts clean:
- `app.config.ts` — remove `provideStellar()` (and `withHttpTrafficMonitoring`)
- `app.ts` — remove `StellarOverlayComponent` import and `<stellar-overlay />` element
- `posts-store.ts` / `users-store.ts` / `comments-store.ts` — remove the `withStellarDevtools(...)` line
- `main.ts` — verify `enableMocking()` is *not* yet wired (or leave it, since handlers.ts can be empty)
- `src/mocks/handlers.ts` — empty array
- `forum.routes.ts` — Threads route removed (we add it back in Scene 1 after Stellar is up, or leave it if we keep it)

**Decision still open:** leave Threads in for Scene 1 (gets the parallel-HTTP recording moment) or drop it for simplicity.

## Open / TODO

- Bypass scenario in msw-lens (other AI working on it)
- Decide on Twin Peaks fixtures for watchlist (Shows: *Twin Peaks*, *Twin Peaks: The Return*; Episodes: pilot, "Zen, or the Skill to Catch a Killer," "Episode 8" obviously)
- Decide whether scene 3 lives in this same repo or a separate one
- Talk-takeaway slide: print the three thesis lines somewhere the audience can read at the end
