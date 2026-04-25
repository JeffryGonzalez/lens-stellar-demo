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

**Bypass:** shipped in msw-lens 0.2.0. Endpoints can be flipped to pass-through via the TUI; bypassed entries land in `src/mocks/bypassed-endpoints.ts` and the worker filters them out of registration so requests fall through to the real API.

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

Reset for Scene 1 lives on the `demo-scene-1-start` branch. Switch to it before recording. Main holds the finished work.

Reverted on the demo branch:
- `app.config.ts` — `provideStellar(...)` removed
- `app.ts` — `StellarOverlayComponent` import and `<stellar-overlay />` removed; Watchlist navbar links removed
- `app.routes.ts` — Watchlist route removed
- `posts-store.ts` / `users-store.ts` / `comments-store.ts` — `withStellarDevtools(...)` removed
- `src/mocks/handlers.ts` — empty array (mock files stay on disk, dormant)

Left in place on the demo branch:
- Threads route, component, and tab — the parallel-HTTP recording is the strongest visual in Scene 1
- Watchlist files (orphaned from routes/nav, harmless)
- Mock handler/manifest files (orphaned from `handlers.ts`, harmless)
- `main.ts` `enableMocking()` wiring (no-op while `handlers.ts` is empty)

## Open / TODO

- Talk-takeaway slide: print the three thesis lines somewhere the audience can read at the end
- Decide whether to record one long video or three separate clips per scene

---

## Scene 1 — Beat-by-beat script notes

**Beat 0 — Start state on screen.** The `/forum` app, posts tab visible, hitting the real JSONPlaceholder API. No overlay, no devtools tab, no badges. Looks like a normal app.

**Beat 1 — "Here's the app."** Click through Posts → Users → Comments → Threads. Show that it works. ~30 seconds. The point is to plant "this is just an app I've been building" in the audience's head before showing them tools.

**Beat 2 — "What do I actually know about what's happening?"** Open browser devtools, glance at the Network tab — show that requests are firing. Close it. Set up the gap: *"I can see HTTP. I can't see state. I can't see why my UI ended up where it ended up."*

**Beat 3 — Wire Stellar in live, three edits.**
- `app.config.ts` — add `provideStellar(withHttpTrafficMonitoring())`. Save.
- `app.ts` — import `StellarOverlayComponent`, drop `<stellar-overlay />` after the router-outlet. Save. Overlay appears in the corner.
- One store — say `posts-store.ts` — add `withStellarDevtools('Posts Store', { description, sourceHint })`. Save. Posts Store shows up in the overlay.

The teaching beat is the *incrementality*. The overlay shows up before the stores are instrumented. The stores instrument independently. You're not buying a framework; you're adding capability one piece at a time.

**Beat 4 — Add devtools to the other two stores.** Quick pass — one line per file. Now all three stores are visible.

**Beat 5 — Walk the overlay panes.** State, history, diffs. Show that history accumulates as you click around. Diffs are syntax-highlighted. Click an entry, watch the state restore for inspection.

**Beat 6 — Threads tab. THE moment.** Navigate to Threads. The audience sees three parallel HTTP bars in the recording timeline, three state-snapshots, all causally connected back to one click. *This is the visual that earns the talk.* Sit on it. Let people see that the same gesture (one navigation) produced three concurrent, named, observable state changes, and that the tool sees all of it.

**Beat 7 — Hit "Copy for AI" on a recording.** Paste into a chat window. Show the AI gets the full causal graph, with descriptions, with HTTP, with timing. Ask the AI a question — *"Why does this page load slowly?"* or similar. Audience sees the AI reading the artifact, reasoning over it, answering with specific reference to the snapshots.

**Land:** *"Your app's runtime is a portable artifact. The thing the AI used to have to guess at is now exportable."* Pause. Breathe. End scene.

**Runtime target:** ~6–8 minutes if you don't dawdle. Risky beat is #6 — if the recording capture isn't pre-armed and you have to fumble to start it, the moment dies. Rehearse that one specifically until it's muscle memory.
