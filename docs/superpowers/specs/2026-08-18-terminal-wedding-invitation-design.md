# Terminal Wedding Invitation Design

## Goal

Build a mobile-first, open-source wedding invitation that feels like connecting to a remote server and exploring a terminal. A new user customizes one JavaScript configuration file and deploys the static files directly to GitHub Pages.

The project deliberately avoids a backend, build tool, photographs, and a configuration UI.

## Visual Direction

Use the approved **Soft Rose** direction:

- Near-black warm background and warm ivory terminal text.
- Rose is an accent for the ASCII heart, attributed wedding-couple artwork, active command, and small status details.
- Monospace typography throughout.
- No CRT distortion, matrix rain, or continuous decorative animation.
- Layout targets mobile screens first and expands into a centered terminal window on larger screens.

## Entry Sequence

1. Show an empty terminal with a blinking cursor.
2. Type an SSH-style command derived from the configured wedding date, for example `ssh wedding@2026.10.24`.
3. Print brief connection messages such as `Connecting...` and `Authorized`.
4. Print an ASCII heart, the attributed wedding-couple artwork, the couple's names, and a short welcome message.
5. Enable the command buttons.

The sequence runs once on initial load. Visitors do not need to type. Selecting a command button visually types that command into the prompt and then prints its result. Commands execute sequentially so animations and output cannot overlap.

When the operating system requests reduced motion, all text appears immediately and the interface remains fully usable.

The wedding-couple artwork remains signed `jgs`, links to Joan G. Stark's source page, and follows the separate personal, non-commercial conditions documented in `THIRD_PARTY_NOTICES.md`. It is not covered by the project's MIT license.

## Commands

The MVP provides exactly these commands:

| Command | Result |
| --- | --- |
| `cat invitation.txt` | Invitation message |
| `whoami` | Bride and groom names and introductions |
| `date` | Localized wedding date and time |
| `pwd` | Venue name and street address |
| `open map` | Prints and opens the configured map link in a new tab |
| `contact` | Bride and groom contact links using `tel:` |
| `cat account.txt` | Bride and groom bank account information as plain text |
| `clear` | Clears command history and restores the welcome block |

## Project Structure

The application uses plain HTML, CSS, and JavaScript with no runtime dependencies or build step.

- `index.html`: accessible page structure, terminal output region, and command controls.
- `styles.css`: responsive Soft Rose presentation, cursor and typing states, and reduced-motion behavior.
- `wedding.config.js`: the only file adopters need to edit.
- `app.js`: configuration validation, entry sequence, command registry, output rendering, and queued typing animation.
- `README.md`: customization, local preview, GitHub Pages deployment, and open-source usage instructions.

## Configuration

`wedding.config.js` assigns a plain object to `window.WEDDING_CONFIG` before `app.js` loads.

```js
window.WEDDING_CONFIG = {
  couple: {
    groom: "김개발",
    bride: "이코딩"
  },
  wedding: {
    date: "2026-10-24T13:00:00+09:00",
    venue: "오픈소스 웨딩홀",
    address: "서울시 예시구 예시로 123",
    mapUrl: "https://map.naver.com/"
  },
  invitation: [
    "서로 다른 브랜치에서 시작한 두 사람이",
    "이제 하나의 인생을 함께 배포하려 합니다."
  ],
  contacts: [
    { label: "신랑", name: "김개발", phone: "010-0000-0000" },
    { label: "신부", name: "이코딩", phone: "010-0000-0000" }
  ],
  accounts: [
    { label: "신랑", bank: "오픈은행", number: "000-0000-0000", holder: "김개발" },
    { label: "신부", bank: "코드은행", number: "111-1111-1111", holder: "이코딩" }
  ]
};
```

All configuration is public because GitHub Pages serves static source files. The README must warn adopters to include only information they consent to publish.

## Data and Error Flow

On startup, `app.js` validates the configuration before beginning the animation. It requires couple names, a valid date, venue, address, map URL, at least one invitation line, and valid contact and account entries.

Valid data is converted into safe DOM text nodes. Configuration values are never inserted as raw HTML. External actions use explicit anchors: `tel:` for phone calls and an `https:` map URL with safe new-tab attributes.

If validation fails, the terminal prints a concise error identifying the invalid configuration path and does not start the entry animation. The page itself remains responsive and readable.

## Accessibility and Mobile Behavior

- Use a live terminal output region without announcing every intermediate typing character.
- Keep command controls as native buttons with visible labels and touch-friendly dimensions.
- Preserve keyboard focus indicators and sufficient contrast.
- Keep output readable at 320 CSS pixels without horizontal page scrolling; long addresses and URLs wrap.
- Auto-scroll the terminal only when new output is appended, without trapping user scrolling.
- Honor `prefers-reduced-motion` by skipping typing delays and cursor animation.

## Verification

Keep verification proportional to this dependency-free MVP:

- Confirm all configured values render correctly.
- Exercise every command and confirm queued commands do not overlap.
- Verify `clear` restores the welcome state.
- Verify map and telephone links have the correct targets.
- Verify invalid configuration produces a readable error.
- Check layout at 320px and a typical mobile width, plus a desktop viewport.
- Check reduced-motion behavior and basic keyboard navigation.

## Out of Scope

- Free-form terminal input, command history, or autocomplete.
- Account-copy actions or gift-payment links.
- Photos, gallery, background music, RSVP collection, analytics, or a backend.
- A web-based configuration form or generated download.
- xterm.js, React, Vite, or another framework/build system.
