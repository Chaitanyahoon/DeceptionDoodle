<p align="center">
  <img src="public/logo.png" width="88" alt="Deception Doodle logo" />
</p>

# Deception Doodle

A real-time P2P multiplayer drawing & social deduction game built with **React 19**, **TypeScript**, **Tailwind CSS**, and **PeerJS (WebRTC)**. No dedicated game server required—rooms run directly host-to-guest in the browser.

---

## Game Modes

### Classic Mode (2+ Players)
1. Players take turns as the **Drawer** (`30s` to pick 1 of 3 secret words).
2. Everyone else races to type guesses in **Chat** (or the inline mobile quick-guess bar) while progressive letter hints unlock over the turn timer.
3. **Balanced Scoring**:
   - **Guessers** earn `100` base + up to `250` speed bonus + order bonus (`+100` 1st, `+50` 2nd, `+25` 3rd).
   - **Drawers** earn `+75` on the first correct guess, a per-guesser share normalized by lobby size, and a **`+50` All-Guessed Bonus** when everyone solves the word.

### Fake Artist Mode (3+ Players)
1. All **Real Artists** see the same secret word; one hidden **Fake Artist** sees `???`.
2. Everyone adds a `15s` stroke to the shared canvas turn-by-turn without making it too obvious.
3. Group votes (`30s`) on who the Fake Artist is:
   - **Caught** (strict plurality): Matching detectives earn `+200`; other artists earn `+50`.
   - **Escaped** (wrong suspect or tie): Fake Artist earns `+300`.

---

## Key Features

- **Real-Time P2P Sync**: Host-authoritative state masking (`sanitizeStateForPlayer`), batched stroke streaming, late-joiner `CANVAS_SYNC` snapshots, and per-tab `sessionStorage` so multi-tab local testing works out of the box.
- **Full Drawing Suite**: Brush, Eraser, Scanline Flood Fill, **Line (Ruler)**, **Circle**, **Rectangle**, **Triangle**, **Eyedropper**, live brush cursor preview, `S/M/L/XL` + slider sizing, **15 curated colors + custom hex picker**, and synced **Undo (`U`) / Redo (`R`) / Clear (`C`)**.
- **Modular Character Builder**: Unified cartoon mascot with **11 presets**, **Randomize**, and isolated `< / >` cycling across **Base**, **10 Colors**, **10 Hats (+None)**, **8 Eye Styles**, and **7 Gear Items (+None)**—editable in both the Lobby and Waiting Room.
- **500+ Tiered Words**: Unique non-repeating prompts organized into **Easy**, **Medium**, **Hard**, and **Mix** difficulty tiers.
- **Mobile & Tablet Ready**: `100dvh` layout, bottom **Game / Chat / Players** tabs below `1024px`, inline mobile quick-guess bar, and `40px+` touch targets.
- **Subtle Web Audio SFX**: Synthesized chimes, ticks, pops, and victory fanfares with persistent mute toggle.

---

## Project Structure

```text
src/
├── components/
│   ├── AvatarSelector.tsx    # Modular trait cycler (Base, Color, Hat, Eyes, Gear)
│   ├── BrandLogo.tsx         # Vector brand emblem & wordmark
│   ├── ChatPanel.tsx         # Live guesses & system feedback
│   ├── DrawingToolbar.tsx    # Draw/shape tools, size presets, 16-swatch palette
│   ├── ErrorBoundary.tsx     # Cartoon-styled fallback boundary
│   ├── GameCanvas.tsx        # 1200x1200 offscreen + DPR canvas, shapes & flood fill
│   ├── GameRoom.tsx          # Room lifecycle, host controls, desktop/mobile views
│   ├── LoadingScreen.tsx     # Connection & reconnect states
│   ├── LobbyScreen.tsx       # Create/join room + Room Settings modal
│   ├── MobileTabs.tsx        # Game / Chat / Players navigation (<1024px)
│   ├── OnboardingTooltip.tsx # Drawing keyboard shortcut tip
│   ├── PlayerList.tsx        # Live sorted leaderboard & turn status
│   ├── ResultsView.tsx       # Final podium & Play Again
│   ├── ToastContext.tsx      # Non-blocking toast notifications
│   ├── VotingPanel.tsx       # Fake Artist suspect voting overlay
│   └── WordSelectionPanel.tsx# 3-word choice overlay
├── data/
│   ├── avatars.tsx           # Modular SVG character renderer & presets
│   └── words.ts              # Word difficulty types & offline fallback
├── hooks/
│   ├── useGameHost.ts        # Host-authoritative state, validation & timers
│   ├── useGameClient.ts      # Client P2P sync & reconnect monitor
│   └── useToast.ts           # Toast context hook
├── network/
│   ├── PeerContext.tsx       # Per-tab PeerJS session lifecycle
│   ├── PeerManager.ts        # WebRTC DataConnection & ICE/TURN resolver
│   └── types.ts              # Game state & protocol message contracts
└── utils/
    ├── gameEnhancements.ts   # Difficulty settings & achievement evaluator
    ├── gameLogic.ts          # Pure sanitization, scoring & vote tallying
    ├── networkUtils.ts       # Exponential backoff & connection monitor
    ├── SoundManager.ts       # Soft sine Web Audio SFX synthesizer
    ├── validation.ts         # P2P stroke, image, chat & rate-limit guards
    └── wordService.ts        # Host-side /api/words fetcher with fallback

api/
├── ice-servers.ts            # GET /api/ice-servers (self-contained STUN/TURN resolver)
└── words.ts                  # GET/POST /api/words (self-contained 500+ word sampler)
```

---

## Getting Started

```bash
git clone https://github.com/Chaitanyahoon/DeceptionDoodle.git
cd DeceptionDoodle
npm install
npm run dev
```

Open `http://localhost:5173`. Both `/api/words` and `/api/ice-servers` are mounted automatically in the Vite dev server. To test multiplayer locally, create a room in Tab 1, copy the join link, and open it in Tab 2.

### Scripts
- `npm run dev` — Start Vite dev server (includes `/api/words` & `/api/ice-servers`)
- `npm run build` — Type-check (`tsc -b`) and build production bundle
- `npm run lint` — Run ESLint
- `npm test -- --run` — Run Vitest unit tests

---

## Deployment (Vercel)

**Vercel** serves the Vite frontend alongside the serverless `/api/words` and `/api/ice-servers` functions via [`vercel.json`](vercel.json) (`/api/*` routes are excluded from SPA rewrites).

> **WebRTC, TURN & Custom Signaling**: PeerJS uses public Google/Cloudflare STUN servers and `0.peerjs.com` by default. For higher player loads and strict corporate/mobile NATs, configure environment variables in Vercel (see [`.env.example`](.env.example)):
> - `TURN_URL` / `TURN_URLS`, `TURN_USERNAME`, `TURN_CREDENTIAL` — served dynamically via `/api/ice-servers` so TURN credentials stay off the client JS bundle
> - Or `METERED_TURN_DOMAIN` + `METERED_TURN_SECRET_KEY` for ephemeral TURN REST credentials
> - Optional self-hosted signaling (`PEER_HOST`, `PEER_PORT`, `PEER_PATH`, `PEER_SECURE`, `PEER_KEY`) — supports e.g. a Render Web Service running `npx peerjs --port $PORT --key peerjs --path /myapp --proxied true`, with automatic fallback to `0.peerjs.com` when `PEER_ALLOW_CLOUD_FALLBACK` is enabled (default)
>
> **Word Bank Privacy**: The 500+ word list in `server/wordBank.ts` stays outside the static client bundle and is fetched only by the active room host through `/api/words`. Active secret words are masked per player over WebRTC by `sanitizeStateForPlayer`.
