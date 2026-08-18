# Terminal Wedding Invitation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a mobile-first static wedding invitation that simulates an SSH connection and lets visitors run predefined wedding-information commands by tapping controls.

**Architecture:** Plain HTML and CSS provide an accessible terminal shell, while one dependency-free JavaScript file owns validation, command results, queued typing, and DOM rendering. Public wedding details live in `wedding.config.js`, the only file adopters edit; automated tests use Node's built-in test runner and browser-specific behavior gets a short manual mobile check.

**Tech Stack:** HTML5, CSS3, browser JavaScript, Node.js built-in `node:test`, GitHub Pages

**Spec:** `docs/superpowers/specs/2026-08-18-terminal-wedding-invitation-design.md`

## Global Constraints

- Use no runtime dependencies, framework, backend, or build step.
- Keep all adopter-editable data in `wedding.config.js` as `window.WEDDING_CONFIG`.
- Use the approved Soft Rose visual direction with monospace typography.
- Provide exactly `cat invitation.txt`, `whoami`, `date`, `pwd`, `open map`, `contact`, and `clear`.
- Do not include bank accounts, photos, music, RSVP, analytics, or free-form command entry.
- Render configuration as text nodes, never as raw HTML.
- Work at 320 CSS pixels without horizontal page scrolling.
- Honor `prefers-reduced-motion` by removing typing and cursor delays.

## File Map

- `package.json`: exposes the zero-dependency `node --test` verification command.
- `wedding.config.js`: contains the public example couple, ceremony, invitation, and contacts.
- `app.js`: exports pure configuration/command helpers for Node tests and bootstraps the browser terminal when `document` exists.
- `index.html`: supplies the semantic terminal, output region, current prompt, and predefined command controls.
- `styles.css`: implements the Soft Rose responsive terminal and motion preferences.
- `tests/app.test.js`: verifies validation, SSH target formatting, command models, phone links, and clear behavior.
- `tests/static-site.test.js`: verifies script order, accessible controls, and required responsive/reduced-motion CSS.
- `README.md`: explains editing, privacy, local preview, testing, and GitHub Pages deployment.

---

### Task 1: Configuration Contract and Pure Command Model

**Files:**
- Create: `package.json`
- Create: `wedding.config.js`
- Create: `app.js`
- Create: `tests/app.test.js`

**Interfaces:**
- Consumes: `window.WEDDING_CONFIG` with `couple`, `wedding`, `invitation`, and `contacts` fields.
- Produces: `validateConfig(config): string[]`, `formatSshTarget(dateText): string`, `createCommandRegistry(config): Record<string, CommandResult>`, and `sanitizePhone(phone): string`.
- `CommandResult` is `{ kind: "lines", lines: string[] }`, `{ kind: "contacts", contacts: Contact[] }`, `{ kind: "map", label: string, href: string }`, or `{ kind: "clear" }`.

- [ ] **Step 1: Add failing tests for validation and SSH target formatting**

Create `tests/app.test.js`:

```js
const test = require("node:test");
const assert = require("node:assert/strict");
const {
  validateConfig,
  formatSshTarget,
  createCommandRegistry,
  sanitizePhone,
} = require("../app.js");

const validConfig = () => ({
  couple: {
    groom: "김개발",
    bride: "이코딩",
    groomIntro: "평생 함께 디버깅하고 싶은 사람",
    brideIntro: "매일을 함께 배포하고 싶은 사람",
  },
  wedding: {
    date: "2026-10-24T13:00:00+09:00",
    venue: "오픈소스 웨딩홀",
    address: "서울시 예시구 예시로 123",
    mapUrl: "https://map.naver.com/",
  },
  invitation: [
    "서로 다른 브랜치에서 시작한 두 사람이",
    "이제 하나의 인생을 함께 배포하려 합니다.",
  ],
  contacts: [
    { label: "신랑", name: "김개발", phone: "010-1234-5678" },
    { label: "신부", name: "이코딩", phone: "010-9876-5432" },
  ],
});

test("valid configuration has no errors", () => {
  assert.deepEqual(validateConfig(validConfig()), []);
});

test("invalid configuration names exact paths", () => {
  const config = validConfig();
  config.couple.bride = "";
  config.wedding.date = "not-a-date";
  config.wedding.mapUrl = "javascript:alert(1)";
  assert.deepEqual(validateConfig(config), [
    "couple.bride",
    "wedding.date",
    "wedding.mapUrl",
  ]);
});

test("SSH target is derived from the configured local date", () => {
  assert.equal(
    formatSshTarget("2026-10-24T13:00:00+09:00"),
    "ssh wedding@2026.10.24",
  );
});
```

- [ ] **Step 2: Run the tests and confirm the missing-module failure**

Run: `node --test tests/app.test.js`

Expected: FAIL because `../app.js` does not exist.

- [ ] **Step 3: Implement the configuration contract and pure helpers**

Create `package.json`:

```json
{
  "name": "terminal-wedding-invitation",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "test": "node --test"
  }
}
```

Create `wedding.config.js` with the same complete values returned by `validConfig()` and assign them to `window.WEDDING_CONFIG`.

Create `app.js` with a UMD-style boundary so tests can require pure helpers without a DOM:

```js
(function terminalWedding(globalScope) {
  "use strict";

  function isText(value) {
    return typeof value === "string" && value.trim().length > 0;
  }

  function isValidHttpsUrl(value) {
    try {
      return new URL(value).protocol === "https:";
    } catch {
      return false;
    }
  }

  function validateConfig(config) {
    const invalid = [];
    const requiredText = [
      ["couple.groom", config?.couple?.groom],
      ["couple.bride", config?.couple?.bride],
      ["couple.groomIntro", config?.couple?.groomIntro],
      ["couple.brideIntro", config?.couple?.brideIntro],
      ["wedding.venue", config?.wedding?.venue],
      ["wedding.address", config?.wedding?.address],
    ];
    for (const [path, value] of requiredText) {
      if (!isText(value)) invalid.push(path);
    }
    if (!isText(config?.wedding?.date) || Number.isNaN(Date.parse(config.wedding.date))) {
      invalid.push("wedding.date");
    }
    if (!isValidHttpsUrl(config?.wedding?.mapUrl)) invalid.push("wedding.mapUrl");
    if (!Array.isArray(config?.invitation) || config.invitation.length === 0 || !config.invitation.every(isText)) {
      invalid.push("invitation");
    }
    if (!Array.isArray(config?.contacts) || config.contacts.length === 0) {
      invalid.push("contacts");
    } else {
      config.contacts.forEach((contact, index) => {
        if (!isText(contact?.label) || !isText(contact?.name) || !isText(contact?.phone)) {
          invalid.push(`contacts.${index}`);
        }
      });
    }
    return invalid;
  }

  function formatSshTarget(dateText) {
    const datePart = dateText.slice(0, 10).replaceAll("-", ".");
    return `ssh wedding@${datePart}`;
  }

  function sanitizePhone(phone) {
    return phone.replace(/[^+\d]/g, "");
  }

  const api = { validateConfig, formatSshTarget, sanitizePhone };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  globalScope.TerminalWedding = api;
})(typeof window !== "undefined" ? window : globalThis);
```

- [ ] **Step 4: Run the focused tests**

Run: `node --test tests/app.test.js`

Expected: all 3 tests PASS.

- [ ] **Step 5: Add failing command-model tests**

Append to `tests/app.test.js`:

```js
test("command registry exposes only the approved commands", () => {
  assert.deepEqual(Object.keys(createCommandRegistry(validConfig())), [
    "cat invitation.txt",
    "whoami",
    "date",
    "pwd",
    "open map",
    "contact",
    "clear",
  ]);
});

test("commands return safe structured data", () => {
  const commands = createCommandRegistry(validConfig());
  assert.deepEqual(commands["cat invitation.txt"], {
    kind: "lines",
    lines: validConfig().invitation,
  });
  assert.deepEqual(commands["open map"], {
    kind: "map",
    label: "네이버 지도에서 열기",
    href: "https://map.naver.com/",
  });
  assert.deepEqual(commands.clear, { kind: "clear" });
  assert.equal(sanitizePhone("010-1234-5678"), "01012345678");
});
```

- [ ] **Step 6: Run the tests and confirm `createCommandRegistry` is missing**

Run: `node --test tests/app.test.js`

Expected: FAIL because `createCommandRegistry` is not exported.

- [ ] **Step 7: Implement `createCommandRegistry`**

Add this function before the `api` declaration in `app.js`, using `ko-KR` date formatting with `Asia/Seoul`:

```js
function createCommandRegistry(config) {
  const weddingDate = new Intl.DateTimeFormat("ko-KR", {
    dateStyle: "full",
    timeStyle: "short",
    timeZone: "Asia/Seoul",
  }).format(new Date(config.wedding.date));

  return {
    "cat invitation.txt": { kind: "lines", lines: [...config.invitation] },
    whoami: {
      kind: "lines",
      lines: [
        `신랑 ${config.couple.groom} — ${config.couple.groomIntro}`,
        `신부 ${config.couple.bride} — ${config.couple.brideIntro}`,
      ],
    },
    date: { kind: "lines", lines: [weddingDate] },
    pwd: {
      kind: "lines",
      lines: [config.wedding.venue, config.wedding.address],
    },
    "open map": {
      kind: "map",
      label: "네이버 지도에서 열기",
      href: config.wedding.mapUrl,
    },
    contact: {
      kind: "contacts",
      contacts: config.contacts.map((contact) => ({ ...contact })),
    },
    clear: { kind: "clear" },
  };
}
```

Export it by changing the API declaration to:

```js
const api = {
  validateConfig,
  formatSshTarget,
  sanitizePhone,
  createCommandRegistry,
};
```

- [ ] **Step 8: Run tests and commit the pure model**

Run: `node --test tests/app.test.js`

Expected: all 5 tests PASS.

Commit:

```bash
git add package.json wedding.config.js app.js tests/app.test.js
git commit -m "feat: add wedding configuration and command model"
```

---

### Task 2: Mobile Terminal Interface and Interaction Queue

**Files:**
- Create: `index.html`
- Create: `styles.css`
- Modify: `app.js`
- Create: `tests/static-site.test.js`

**Interfaces:**
- Consumes: `window.WEDDING_CONFIG` and the four helpers completed in Task 1.
- Produces: `createTerminalController(elements, config, options)` with `start(): Promise<void>` and `execute(command): Promise<void>`.
- `options` is `{ typingDelay: number, lineDelay: number }`; reduced-motion supplies zero for both values.

- [ ] **Step 1: Add a failing static-shell test**

Create `tests/static-site.test.js`:

```js
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");

test("HTML loads config before the app and exposes accessible terminal regions", () => {
  const html = fs.readFileSync("index.html", "utf8");
  assert.ok(html.indexOf("wedding.config.js") < html.indexOf("app.js"));
  assert.match(html, /id="terminal-output"[^>]*aria-live="polite"/);
  assert.match(html, /id="terminal-prompt"/);
  assert.match(html, /id="command-list"/);
  assert.match(html, /data-command="cat invitation\.txt"/);
  assert.match(html, /data-command="clear"/);
});

test("CSS contains small-screen and reduced-motion rules", () => {
  const css = fs.readFileSync("styles.css", "utf8");
  assert.match(css, /@media\s*\(max-width:\s*360px\)/);
  assert.match(css, /@media\s*\(prefers-reduced-motion:\s*reduce\)/);
  assert.match(css, /overflow-wrap:\s*anywhere/);
});
```

- [ ] **Step 2: Run the static test and confirm missing-file failures**

Run: `node --test tests/static-site.test.js`

Expected: FAIL because `index.html` and `styles.css` do not exist.

- [ ] **Step 3: Create the semantic HTML shell**

Create `index.html` with this structure:

```html
<!doctype html>
<html lang="ko">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="theme-color" content="#171313">
    <meta name="description" content="터미널에서 만나는 모바일 청첩장">
    <title>Terminal Wedding</title>
    <link rel="stylesheet" href="styles.css">
  </head>
  <body>
    <main class="terminal" aria-label="모바일 청첩장 터미널">
      <header class="terminal__bar" aria-hidden="true">
        <span></span><span></span><span></span>
        <p>wedding — ssh</p>
      </header>
      <section class="terminal__viewport">
        <div id="terminal-output" class="terminal__output" aria-live="polite" aria-atomic="false"></div>
        <div class="terminal__input" aria-hidden="true">
          <span class="prompt">guest@mobile ~ %</span>
          <span id="terminal-prompt"></span><span class="cursor">▌</span>
        </div>
      </section>
      <nav id="command-list" class="commands" aria-label="청첩장 명령어" hidden>
        <button type="button" data-command="cat invitation.txt">invitation</button>
        <button type="button" data-command="whoami">couple</button>
        <button type="button" data-command="date">date</button>
        <button type="button" data-command="pwd">venue</button>
        <button type="button" data-command="open map">map</button>
        <button type="button" data-command="contact">contact</button>
        <button type="button" data-command="clear">clear</button>
      </nav>
    </main>
    <noscript>이 청첩장은 JavaScript를 켜야 확인할 수 있습니다.</noscript>
    <script src="wedding.config.js"></script>
    <script src="app.js"></script>
  </body>
</html>
```

- [ ] **Step 4: Implement the complete Soft Rose CSS**

Create `styles.css` with the approved palette and these required behaviors:

```css
:root {
  color-scheme: dark;
  --page: #0f0c0c;
  --surface: #171313;
  --surface-raised: #201a1a;
  --border: #5f4945;
  --text: #f2ddd2;
  --muted: #ae9086;
  --rose: #ffb18d;
  --error: #ff8f8f;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace;
}

* { box-sizing: border-box; }
html { background: var(--page); }
body {
  min-width: 320px;
  margin: 0;
  padding: 16px;
  background: radial-gradient(circle at top, #2b2020 0, var(--page) 52%);
  color: var(--text);
}
button, a { font: inherit; }
.terminal {
  width: min(100%, 720px);
  min-height: calc(100dvh - 32px);
  margin: 0 auto;
  overflow: hidden;
  border: 1px solid var(--border);
  border-radius: 18px;
  background: var(--surface);
  box-shadow: 0 22px 70px rgb(0 0 0 / 35%);
}
.terminal__bar {
  display: flex;
  align-items: center;
  gap: 7px;
  min-height: 42px;
  padding: 0 14px;
  border-bottom: 1px solid var(--border);
  background: var(--surface-raised);
}
.terminal__bar span { width: 9px; height: 9px; border-radius: 50%; background: var(--rose); opacity: .75; }
.terminal__bar p { margin: 0 auto 0 4px; color: var(--muted); font-size: .75rem; }
.terminal__viewport { padding: 20px 16px 12px; }
.terminal__output { min-height: 46vh; white-space: pre-wrap; overflow-wrap: anywhere; line-height: 1.7; }
.terminal__input { display: flex; gap: .55rem; min-height: 1.7em; line-height: 1.7; }
.prompt, .output--muted { color: var(--muted); }
.output--accent, .output-link { color: var(--rose); }
.output--error { color: var(--error); }
.cursor { color: var(--rose); animation: blink 1s steps(1) infinite; }
.commands { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; padding: 12px 16px 18px; }
.commands[hidden] { display: none; }
.commands button {
  min-height: 44px;
  padding: 10px 12px;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: transparent;
  color: var(--text);
  text-align: left;
}
.commands button:hover, .commands button:focus-visible { border-color: var(--rose); color: var(--rose); background: rgb(255 177 141 / 7%); }
.commands button:disabled { cursor: wait; opacity: .5; }
.output-link, .contact-link { text-underline-offset: 3px; }
@keyframes blink { 50% { opacity: 0; } }
@media (min-width: 600px) { .commands { grid-template-columns: repeat(4, minmax(0, 1fr)); } }
@media (max-width: 360px) { body { padding: 0; } .terminal { min-height: 100dvh; border: 0; border-radius: 0; } }
@media (prefers-reduced-motion: reduce) { *, *::before, *::after { scroll-behavior: auto !important; animation-duration: .01ms !important; animation-iteration-count: 1 !important; } }
```

- [ ] **Step 5: Run the static tests**

Run: `node --test tests/static-site.test.js`

Expected: both tests PASS.

- [ ] **Step 6: Add the browser controller and queued animation**

Extend `app.js` without changing the tested pure helpers:

- `appendLine(parent, text, className)` must create a `div`, assign `textContent`, append it, and scroll the terminal into view.
- `appendLink(parent, text, href, className)` must create an anchor, set `textContent`, `href`, and safe attributes. Permit only the already-validated `https:` map link and `tel:${sanitizePhone(phone)}`.
- `typeText(element, text, delay)` must append one Unicode code point at a time using `Array.from(text)`; zero delay assigns `textContent` immediately.
- `createTerminalController(elements, config, options)` must maintain one promise queue, mark the controls busy without disabling later clicks, and expose `start` and `execute`.
- `start()` must type the SSH target, print connection lines, the six-line ASCII heart, couple names, and `Choose a command to continue_`, then reveal controls.
- `execute(command)` must enqueue prompt typing and structured-result rendering. `clear` empties output and restores the welcome block without replaying connection delays.
- The single DOM bootstrap must validate config first. Validation errors render as `config error: <path>` and keep controls hidden.
- A command button click calls `execute(button.dataset.command)`. The map result prints a safe link instead of calling a delayed popup, so mobile popup blockers cannot discard it.
- Compute `typingDelay: 0` and `lineDelay: 0` when `matchMedia("(prefers-reduced-motion: reduce)").matches`; otherwise use `typingDelay: 34` and `lineDelay: 180`.

Use this controller implementation, keeping every configured string on `textContent`:

```js
function sleep(milliseconds) {
  return milliseconds === 0
    ? Promise.resolve()
    : new Promise((resolve) => globalScope.setTimeout(resolve, milliseconds));
}

async function typeText(element, text, delay) {
  element.textContent = "";
  if (delay === 0) {
    element.textContent = text;
    return;
  }
  for (const character of Array.from(text)) {
    element.textContent += character;
    await sleep(delay);
  }
}

function keepLatestLineVisible(parent) {
  parent.lastElementChild?.scrollIntoView({ block: "nearest" });
}

function appendLine(parent, text, className = "") {
  const line = document.createElement("div");
  line.textContent = text;
  if (className) line.className = className;
  parent.append(line);
  keepLatestLineVisible(parent);
  return line;
}

function appendLink(parent, text, href, className) {
  const line = document.createElement("div");
  const link = document.createElement("a");
  link.textContent = text;
  link.href = href;
  link.className = className;
  if (href.startsWith("https:")) {
    link.target = "_blank";
    link.rel = "noopener noreferrer";
  }
  line.append(link);
  parent.append(line);
  keepLatestLineVisible(parent);
}

function createTerminalController(elements, config, options) {
  const commands = createCommandRegistry(config);
  let queue = Promise.resolve();

  const renderWelcome = () => {
    [
      "  .:::.   .:::.  ",
      " :::::::.::::::: ",
      " ::::::::::::::: ",
      "  ':::::::::::'  ",
      "    ':::::::'    ",
      "      ':::'      ",
    ].forEach((line) => appendLine(elements.output, line, "output--accent"));
    appendLine(elements.output, `${config.couple.groom} & ${config.couple.bride}`);
    appendLine(elements.output, "WELCOME TO OUR WEDDING");
    appendLine(elements.output, "Choose a command to continue_", "output--muted");
  };

  const renderResult = (result) => {
    if (result.kind === "clear") {
      elements.output.replaceChildren();
      renderWelcome();
      return;
    }
    if (result.kind === "lines") {
      result.lines.forEach((line) => appendLine(elements.output, line));
      return;
    }
    if (result.kind === "map") {
      appendLink(elements.output, result.label, result.href, "output-link");
      return;
    }
    result.contacts.forEach((contact) => {
      appendLink(
        elements.output,
        `${contact.label} ${contact.name} · ${contact.phone}`,
        `tel:${sanitizePhone(contact.phone)}`,
        "contact-link",
      );
    });
  };

  const start = async () => {
    const sshCommand = formatSshTarget(config.wedding.date);
    await typeText(elements.prompt, sshCommand, options.typingDelay);
    appendLine(elements.output, `guest@mobile ~ % ${sshCommand}`, "output--muted");
    elements.prompt.textContent = "";
    await sleep(options.lineDelay);
    appendLine(elements.output, "Connecting to wedding server...", "output--muted");
    await sleep(options.lineDelay);
    appendLine(elements.output, "Authorized ✓", "output--accent");
    await sleep(options.lineDelay);
    renderWelcome();
    elements.controls.hidden = false;
  };

  const execute = (command) => {
    if (!commands[command]) return Promise.resolve();
    queue = queue.then(async () => {
      elements.controls.setAttribute("aria-busy", "true");
      await typeText(elements.prompt, command, options.typingDelay);
      appendLine(elements.output, `guest@mobile ~ % ${command}`, "output--muted");
      elements.prompt.textContent = "";
      await sleep(options.lineDelay);
      renderResult(commands[command]);
      elements.controls.removeAttribute("aria-busy");
    });
    return queue;
  };

  return { start, execute };
}
```

Export `createTerminalController` in the same `api` object so its public boundary is inspectable, while keeping DOM access inside the bootstrap guard:

```js
if (typeof document !== "undefined") {
  document.addEventListener("DOMContentLoaded", () => {
    const output = document.getElementById("terminal-output");
    const prompt = document.getElementById("terminal-prompt");
    const controls = document.getElementById("command-list");
    const config = globalScope.WEDDING_CONFIG;
    const errors = validateConfig(config);
    if (errors.length > 0) {
      errors.forEach((path) => appendLine(output, `config error: ${path}`, "output--error"));
      return;
    }
    const reducedMotion = globalScope.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const controller = createTerminalController(
      { output, prompt, controls },
      config,
      reducedMotion ? { typingDelay: 0, lineDelay: 0 } : { typingDelay: 34, lineDelay: 180 },
    );
    controls.addEventListener("click", (event) => {
      const button = event.target.closest("[data-command]");
      if (button) controller.execute(button.dataset.command);
    });
    controller.start();
  });
}
```

- [ ] **Step 7: Run the full automated suite**

Run: `node --test`

Expected: all 7 tests PASS with no uncaught errors.

- [ ] **Step 8: Preview the actual page at mobile widths**

Run a local static server from the repository root:

```powershell
python -m http.server 8080
```

Open `http://localhost:8080/` and verify:

- At 320px, no page-level horizontal scroll appears and every command is at least 44px tall.
- The SSH sequence completes and reveals all seven controls.
- Tapping controls quickly still renders complete results in click order.
- `open map` renders a clickable HTTPS link and `contact` renders callable telephone links.
- `clear` restores the welcome block.
- With reduced motion emulated, all content appears immediately.

- [ ] **Step 9: Commit the working interface**

```bash
git add index.html styles.css app.js tests/static-site.test.js
git commit -m "feat: build interactive terminal invitation"
```

---

### Task 3: Open-Source Handoff and Final Verification

**Files:**
- Create: `README.md`
- Modify: `package.json`
- Modify: `tests/static-site.test.js`

**Interfaces:**
- Consumes: the finished static invitation and its single configuration file.
- Produces: a documented customization/deployment workflow and a final verification command.

- [ ] **Step 1: Add a failing documentation-contract test**

Append to `tests/static-site.test.js`:

```js
test("README documents the public config and GitHub Pages workflow", () => {
  const readme = fs.readFileSync("README.md", "utf8");
  assert.match(readme, /wedding\.config\.js/);
  assert.match(readme, /공개/);
  assert.match(readme, /GitHub Pages/);
  assert.match(readme, /node --test/);
});
```

- [ ] **Step 2: Run the documentation test and confirm the missing-file failure**

Run: `node --test tests/static-site.test.js`

Expected: FAIL because `README.md` does not exist.

- [ ] **Step 3: Write the concise adopter README**

Create `README.md` with these exact sections and concrete instructions:

```markdown
# Terminal Wedding Invitation

개발자를 위한 모바일 터미널 콘셉트의 오픈소스 청첩장입니다. 서버와 빌드 과정 없이 GitHub Pages에서 동작합니다.

## 빠른 시작

1. 저장소를 Fork하거나 다운로드합니다.
2. `wedding.config.js`의 이름, 소개, 날짜, 장소, 지도 링크, 연락처를 수정합니다.
3. `index.html`을 열어 내용을 확인합니다.
4. 저장소의 Settings → Pages에서 배포 브랜치를 선택합니다.

## 설정

`wedding.config.js`만 수정하면 접속 명령의 날짜와 모든 명령 결과가 함께 바뀝니다. 날짜는 시간대가 포함된 ISO 8601 형식인 `2026-10-24T13:00:00+09:00`처럼 입력합니다. 지도 링크는 `https://`로 시작해야 합니다.

## 개인정보 주의

GitHub Pages와 `wedding.config.js`의 내용은 모두 공개됩니다. 공개에 동의한 이름, 주소, 전화번호만 입력하세요. 이 프로젝트는 계좌 정보를 요구하거나 저장하지 않습니다.

## 로컬 확인과 테스트

`index.html`을 브라우저에서 직접 열거나 저장소 루트에서 `python -m http.server 8080`을 실행한 뒤 `http://localhost:8080/`을 엽니다. Node.js가 설치되어 있다면 `node --test`로 자동 검증을 실행할 수 있습니다.

## GitHub Pages 배포

GitHub 저장소의 Settings → Pages → Build and deployment에서 `Deploy from a branch`를 선택하고, `main` 브랜치의 `/ (root)`를 저장합니다. 표시된 공개 주소에서 청첩장을 확인합니다.

## 명령어

`cat invitation.txt`, `whoami`, `date`, `pwd`, `open map`, `contact`, `clear`를 화면 버튼으로 실행할 수 있습니다.

## 라이선스

라이선스 파일을 추가하기 전까지 저작권은 저장소 소유자에게 있습니다. 공개 배포 전에 원하는 오픈소스 라이선스를 선택하세요.
```

- [ ] **Step 4: Add a final verification script**

Change `package.json` scripts to:

```json
"scripts": {
  "test": "node --test",
  "verify": "node --test"
}
```

- [ ] **Step 5: Run automated and manual final checks**

Run: `node --test`

Expected: all 8 tests PASS.

Then reload the local page once at 320px and once at 390px, exercise every command, inspect the browser console for errors, and confirm no account, photo, audio, analytics, or network API code exists:

```powershell
rg -n "account|bank|audio|analytics|fetch\(|XMLHttpRequest|WebSocket" index.html styles.css app.js wedding.config.js README.md
```

Expected: only explanatory README wording may match; application files contain none of these features.

- [ ] **Step 6: Commit documentation and final verification**

```bash
git add README.md package.json tests/static-site.test.js
git commit -m "docs: add customization and deployment guide"
```
