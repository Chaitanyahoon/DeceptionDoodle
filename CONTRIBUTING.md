# Contributing to Deception Doodle

Thanks for contributing to **Deception Doodle**! This guide covers local setup, architecture conventions, and verification steps.

---

## Prerequisites

- **Node.js** 18+ and **npm**
- **Git**

## Local Setup

```bash
git clone https://github.com/Chaitanyahoon/DeceptionDoodle.git
cd DeceptionDoodle
npm install
npm run dev
```

### Testing Two Players Locally
Peer sessions use per-tab `sessionStorage` ([PeerContext.tsx](src/network/PeerContext.tsx)), so you can test multiplayer on one browser:
1. Create a room in Tab 1 (`http://localhost:5173`).
2. Click **COPY JOIN LINK** and open it in Tab 2.
3. Host controls Mode, Rounds, Draw Time, and Word Difficulty from the waiting lobby.

---

## Architecture & Conventions

- **Strict TypeScript**: Avoid `any`; update [src/network/types.ts](src/network/types.ts) whenever adding protocol messages or game state fields.
- **Host Authority & P2P Validation**: All client messages (`JOIN_REQUEST`, `CHAT_MESSAGE`, `DRAW_STROKE`, `STROKE_BATCH`, `SUBMIT_VOTE`) must be validated on the host in [src/hooks/useGameHost.ts](src/hooks/useGameHost.ts) using helpers in [src/utils/validation.ts](src/utils/validation.ts). Never expose `wordToGuess` or `fakeArtistId` outside `sanitizeStateForPlayer` in [src/utils/gameLogic.ts](src/utils/gameLogic.ts).
- **Pure Game Logic**: Keep scoring, sanitization, edit-distance hints, and vote tallying pure inside [src/utils/gameLogic.ts](src/utils/gameLogic.ts) with unit tests in [src/utils/gameLogic.test.ts](src/utils/gameLogic.test.ts).
- **UI Consistency**: Follow the bright cartoon neo-brutalist theme (`border-[3px] border-black`, bold shadows, `40px+` touch targets, `lg:` desktop sidebars with `MobileTabs` below `1024px`).

---

## Verification Checklist Before Opening a PR

Run all three checks and ensure zero errors:

```bash
npm run build
npm run lint
npm test -- --run
```

If modifying networking, canvas rendering, or lobby flows, also verify both desktop (`1280x800`) and mobile (`390x844`) viewports in a live browser.
