const test = require("node:test");
const assert = require("node:assert/strict");
const {
  validateConfig,
  formatSshTarget,
  createCommandRegistry,
  sanitizePhone,
  createTerminalController,
  getTimingOptions,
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
  accounts: [
    { label: "신랑", bank: "오픈은행", number: "000-0000-0000", holder: "김개발" },
    { label: "신부", bank: "코드은행", number: "111-1111-1111", holder: "이코딩" },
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

test("invalid account configuration names exact paths", () => {
  const config = validConfig();
  config.accounts[0].holder = "";
  assert.deepEqual(validateConfig(config), ["accounts.0"]);
});

test("SSH target is derived from the configured local date", () => {
  assert.equal(
    formatSshTarget("2026-10-24T13:00:00+09:00"),
    "ssh wedding@2026.10.24",
  );
});

test("standard motion uses readable typing and a command pause", () => {
  assert.deepEqual(getTimingOptions(false), {
    typingDelay: 50,
    lineDelay: 180,
    flashDuration: 160,
    commandPause: 400,
  });
});

test("reduced motion removes every animation delay", () => {
  assert.deepEqual(getTimingOptions(true), {
    typingDelay: 0,
    lineDelay: 0,
    flashDuration: 0,
    commandPause: 0,
  });
});

test("command registry exposes only the approved commands", () => {
  assert.deepEqual(Object.keys(createCommandRegistry(validConfig())), [
    "cat invitation.txt",
    "whoami",
    "date",
    "pwd",
    "open map",
    "contact",
    "cat account.txt",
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
  assert.deepEqual(commands["cat account.txt"], {
    kind: "lines",
    lines: [
      "신랑 · 오픈은행 000-0000-0000 · 김개발",
      "신부 · 코드은행 111-1111-1111 · 이코딩",
    ],
  });
  assert.deepEqual(commands.clear, { kind: "clear" });
  assert.equal(sanitizePhone("010-1234-5678"), "01012345678");
});

function createFakeNode() {
  const classes = new Set();
  return {
    textContent: "",
    className: "",
    hidden: true,
    children: [],
    attributes: {},
    classList: {
      add(name) {
        classes.add(name);
      },
      remove(name) {
        classes.delete(name);
      },
      contains(name) {
        return classes.has(name);
      },
    },
    append(...nodes) {
      this.children.push(...nodes);
    },
    replaceChildren() {
      this.children = [];
    },
    setAttribute(name, value) {
      this.attributes[name] = value;
    },
    removeAttribute(name) {
      delete this.attributes[name];
    },
    scrollIntoView() {},
    get lastElementChild() {
      return this.children.at(-1);
    },
  };
}

function withFakeDocument(run) {
  const originalDocument = global.document;
  global.document = { createElement: () => createFakeNode() };
  return Promise.resolve(run()).finally(() => {
    global.document = originalDocument;
  });
}

test("terminal start prints connection details and reveals commands", () =>
  withFakeDocument(async () => {
    const elements = {
      output: createFakeNode(),
      input: createFakeNode(),
      prompt: createFakeNode(),
      controls: createFakeNode(),
    };
    const controller = createTerminalController(elements, validConfig(), {
      typingDelay: 0,
      lineDelay: 0,
      flashDuration: 0,
      commandPause: 0,
    });

    await controller.start();

    assert.equal(elements.controls.hidden, false);
    assert.ok(elements.output.children.some((line) => line.textContent === "Authorized ✓"));
    assert.ok(elements.output.children.some((line) => line.textContent === "김개발 & 이코딩"));
  }));

test("welcome renders the signed wedding artwork with its source link", () =>
  withFakeDocument(async () => {
    const elements = {
      output: createFakeNode(),
      input: createFakeNode(),
      prompt: createFakeNode(),
      controls: createFakeNode(),
    };
    const controller = createTerminalController(elements, validConfig(), {
      typingDelay: 0,
      lineDelay: 0,
      flashDuration: 0,
      commandPause: 0,
    });

    await controller.start();

    const artwork = elements.output.children.find(
      (line) => line.className === "ascii-couple",
    );
    assert.ok(artwork, "signed wedding artwork should be rendered");
    assert.ok(artwork.textContent.includes("mMm"));
    assert.ok(artwork.textContent.includes("_[_]_"));
    const artworkLines = artwork.textContent.split("\n");
    assert.equal(artworkLines.at(-1).trim(), "jgs");
    assert.equal(artworkLines.at(-2), "    `----------'--");
    assert.ok(
      !artworkLines.slice(0, -1).some((line) => line.includes("jgs")),
      "the signature should not interrupt the couple artwork",
    );

    const creditLineIndex = elements.output.children.findIndex((line) =>
      line.children.some((child) => child.className === "art-credit"),
    );
    const welcomeHintIndex = elements.output.children.findIndex(
      (line) => line.textContent === "Choose a command to continue_",
    );
    const credit = elements.output.children[creditLineIndex].children[0];
    assert.equal(credit.textContent, "ASCII art: Joan G. Stark (jgs)");
    assert.equal(
      credit.href,
      "https://oldcompcz.github.io/jgs/joan_stark/wedding.html",
    );
    assert.ok(
      creditLineIndex > welcomeHintIndex,
      "the source link should stay at the bottom of the welcome block",
    );
  }));

test("terminal commands run in order and clear restores the welcome", () =>
  withFakeDocument(async () => {
    const elements = {
      output: createFakeNode(),
      input: createFakeNode(),
      prompt: createFakeNode(),
      controls: createFakeNode(),
    };
    const controller = createTerminalController(elements, validConfig(), {
      typingDelay: 0,
      lineDelay: 0,
      flashDuration: 0,
      commandPause: 0,
    });

    await Promise.all([controller.execute("whoami"), controller.execute("date")]);
    const resultText = elements.output.children.map((line) => line.textContent);
    assert.ok(resultText.indexOf("신랑 김개발 — 평생 함께 디버깅하고 싶은 사람") < resultText.indexOf("2026년 10월 24일 토요일 오후 1:00"));

    await controller.execute("clear");
    assert.ok(elements.output.children.some((line) => line.textContent === "WELCOME TO OUR WEDDING"));
    assert.equal(elements.controls.attributes["aria-busy"], undefined);
  }));

test("terminal output keeps its scroll container at the latest prompt", () =>
  withFakeDocument(async () => {
    const scrollContainer = createFakeNode();
    scrollContainer.scrollHeight = 1000;
    scrollContainer.scrollTop = 0;
    const elements = {
      output: createFakeNode(),
      input: createFakeNode(),
      prompt: createFakeNode(),
      controls: createFakeNode(),
    };
    elements.output.parentElement = scrollContainer;
    const controller = createTerminalController(elements, validConfig(), {
      typingDelay: 0,
      lineDelay: 0,
      flashDuration: 0,
      commandPause: 0,
    });

    await controller.start();

    assert.equal(scrollContainer.scrollTop, 1000);
  }));

test("intro command flashes once before its command pause", () =>
  withFakeDocument(async () => {
    const originalSetTimeout = global.setTimeout;
    const timers = [];
    global.setTimeout = (callback, milliseconds) => {
      timers.push({ callback, milliseconds });
      return timers.length;
    };

    try {
      const elements = {
        output: createFakeNode(),
        input: createFakeNode(),
        prompt: createFakeNode(),
        controls: createFakeNode(),
      };
      const controller = createTerminalController(elements, validConfig(), {
        typingDelay: 0,
        lineDelay: 0,
        flashDuration: 160,
        commandPause: 400,
      });

      const startup = controller.start();
      await new Promise((resolve) => setImmediate(resolve));

      assert.equal(elements.prompt.classList.contains("terminal-prompt--flash"), true);
      assert.equal(elements.input.classList.contains("terminal-prompt--flash"), false);
      assert.deepEqual(timers.map(({ milliseconds }) => milliseconds), [160]);
      assert.equal(elements.output.children.length, 0);

      timers[0].callback();
      await new Promise((resolve) => setImmediate(resolve));
      assert.equal(elements.prompt.classList.contains("terminal-prompt--flash"), false);
      assert.deepEqual(timers.map(({ milliseconds }) => milliseconds), [160, 400]);
      assert.equal(elements.output.children.length, 0);

      timers[1].callback();
      await startup;
      assert.ok(
        elements.output.children.some(
          (line) => line.textContent === "Connecting to wedding server...",
        ),
      );
    } finally {
      global.setTimeout = originalSetTimeout;
    }
  }));

test("button command flashes once before its command pause", () =>
  withFakeDocument(async () => {
    const originalSetTimeout = global.setTimeout;
    const timers = [];
    global.setTimeout = (callback, milliseconds) => {
      timers.push({ callback, milliseconds });
      return timers.length;
    };

    try {
      const elements = {
        output: createFakeNode(),
        input: createFakeNode(),
        prompt: createFakeNode(),
        controls: createFakeNode(),
      };
      const controller = createTerminalController(elements, validConfig(), {
        typingDelay: 0,
        lineDelay: 0,
        flashDuration: 160,
        commandPause: 400,
      });

      const execution = controller.execute("date");
      await new Promise((resolve) => setImmediate(resolve));

      assert.equal(elements.prompt.textContent, "date");
      assert.equal(elements.prompt.classList.contains("terminal-prompt--flash"), true);
      assert.equal(elements.input.classList.contains("terminal-prompt--flash"), false);
      assert.deepEqual(timers.map(({ milliseconds }) => milliseconds), [160]);
      assert.equal(elements.output.children.length, 0);

      timers[0].callback();
      await new Promise((resolve) => setImmediate(resolve));
      assert.equal(elements.prompt.classList.contains("terminal-prompt--flash"), false);
      assert.deepEqual(timers.map(({ milliseconds }) => milliseconds), [160, 400]);

      timers[1].callback();
      await execution;
      assert.equal(elements.prompt.textContent, "");
      assert.ok(
        elements.output.children.some(
          (line) => line.textContent === "guest@mobile ~ % date",
        ),
      );
    } finally {
      global.setTimeout = originalSetTimeout;
    }
  }));
