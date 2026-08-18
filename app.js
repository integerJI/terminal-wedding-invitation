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
      ["couple.groomEnglish", config?.couple?.groomEnglish],
      ["couple.brideEnglish", config?.couple?.brideEnglish],
      ["couple.groomIntro", config?.couple?.groomIntro],
      ["couple.brideIntro", config?.couple?.brideIntro],
      ["wedding.venue", config?.wedding?.venue],
      ["wedding.address", config?.wedding?.address],
    ];

    for (const [path, value] of requiredText) {
      if (!isText(value)) invalid.push(path);
    }

    if (
      !isText(config?.wedding?.date) ||
      Number.isNaN(Date.parse(config.wedding.date))
    ) {
      invalid.push("wedding.date");
    }

    if (!isValidHttpsUrl(config?.wedding?.mapUrl)) {
      invalid.push("wedding.mapUrl");
    }

    if (
      !Array.isArray(config?.invitation) ||
      config.invitation.length === 0 ||
      !config.invitation.every(isText)
    ) {
      invalid.push("invitation");
    }

    if (!Array.isArray(config?.contacts) || config.contacts.length === 0) {
      invalid.push("contacts");
    } else {
      config.contacts.forEach((contact, index) => {
        if (
          !isText(contact?.label) ||
          !isText(contact?.name) ||
          !isText(contact?.phone)
        ) {
          invalid.push(`contacts.${index}`);
        }
      });
    }

    if (!Array.isArray(config?.accounts) || config.accounts.length === 0) {
      invalid.push("accounts");
    } else {
      config.accounts.forEach((account, index) => {
        if (
          !isText(account?.label) ||
          !isText(account?.bank) ||
          !isText(account?.number) ||
          !isText(account?.holder)
        ) {
          invalid.push(`accounts.${index}`);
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

  function centerText(text, width) {
    const safeText = text.slice(0, width);
    const remaining = width - safeText.length;
    const left = Math.floor(remaining / 2);
    return `${" ".repeat(left)}${safeText}${" ".repeat(remaining - left)}`;
  }

  function formatCakeDate(dateText) {
    const date = new Date(dateText);
    const month = new Intl.DateTimeFormat("en-US", {
      month: "long",
      timeZone: "Asia/Seoul",
    }).format(date);
    const day = Number(
      new Intl.DateTimeFormat("en-US", {
        day: "numeric",
        timeZone: "Asia/Seoul",
      }).format(date),
    );
    const remainder = day % 100;
    const suffix =
      remainder >= 11 && remainder <= 13
        ? "th"
        : { 1: "st", 2: "nd", 3: "rd" }[day % 10] || "th";
    return `${month} ${day}${suffix}`;
  }

  function buildWeddingCakeArt(config) {
    const couple = `${config.couple.groomEnglish.toUpperCase()} & ${config.couple.brideEnglish.toUpperCase()}`;
    const date = formatCakeDate(config.wedding.date);

    return [
      ">> wedding cake-4 w/risers between layers << 10/96",
      "- bride and groom have eyes too !<",
      "                                        _",
      "                                 mMm  _[_]_",
      '                                /(")\\  (")',
      "                               //)^(\\\\//:\\\\",
      "                              /(/&@&\\)\\|~|/",
      "                             / /-~`~-\\ |||",
      "                             `/       \\|||",
      "                             `----------'--",
      "                      ()@()@()@()@()@()@()@()@()@()",
      "                       }                         {",
      `                       }${centerText(couple, 25)}{`,
      "                       }                         {",
      `                       }${centerText(date, 25)}{`,
      "                       }                         {",
      "                      ()@()@()@()@()@()@()@()@()@()",
      "                             ))))))>*<((((((",
      "                ()@()@()@()@()@()@()@()@()@()@()@()@()@()",
      "                 }         _  _           _  _         {",
      "                 }        ( \\/ )         ( \\/ )        {",
      "                 }         \\  /           \\  /         {",
      "                 }          \\/             \\/          {",
      "                 }                                     {",
      "                ()@()@()@()@()@()@()@()@()@()@()@()@()@()",
      "                          )))))))))>*<(((((((((",
      "          ()@()@()@()@()@()@()@()@()@()@()@()@()@()@()@()@()@()",
      "           }    _____              __       __               {",
      "           }   (  /__)            (  )  /  /  )              {",
      "           }     /  \\  _  ,  -/-    /  /  / . ,   /_  _  ,   {",
      "           }    /   /_(/_/_)_/_    /  /  /_/_/_)_/ (_(/_/_)_ {",
      "           } (_/___/              (__/__/                    {",
      "           }                                                 {",
      "          ()@()@()@()@()@()@()@()@()@()@()@()@()@()@()@()@()@()",
      "                       ))))))))))))>*<((((((((((((",
      "    ()@()@()@()@()@()@()@()@()@()@()@()@()@()@()@()@()@()@()@()@()@()",
      "     }      ___                                                    {",
      "     }     /  /)                           _                       {",
      "     }    /   `_,_,_,  _, ,_   __, -/-    // __, -/-. _,_,_,  ,    {",
      "     }   /    (_) / (_(_/_/ (_(_/(_/_(_/_(/_(_/(_/_/_(_) / (_/_)_  {",
      "     }  (___)         _/_                                          {",
      " jgs }               (/                                            {",
      "    ()@()@()@()@()@()@()@()@()@()@()@()@()@()@()@()@()@()@()@()@()@()",
    ].join("\n");
  }

  function getTimingOptions(reducedMotion) {
    return reducedMotion
      ? { typingDelay: 0, lineDelay: 0, flashDuration: 0, commandPause: 0 }
      : {
          typingDelay: 50,
          lineDelay: 180,
          flashDuration: 160,
          commandPause: 400,
        };
  }

  function createCommandRegistry(config) {
    const weddingDate = new Intl.DateTimeFormat("ko-KR", {
      dateStyle: "full",
      timeStyle: "short",
      timeZone: "Asia/Seoul",
    }).format(new Date(config.wedding.date));

    return {
      "cat invitation.txt": {
        kind: "lines",
        lines: [...config.invitation],
      },
      whoami: {
        kind: "lines",
        lines: [
          `신랑 ${config.couple.groom} — ${config.couple.groomIntro}`,
          `신부 ${config.couple.bride} — ${config.couple.brideIntro}`,
        ],
      },
      date: {
        kind: "lines",
        lines: [weddingDate],
      },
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
      "cat account.txt": {
        kind: "lines",
        lines: config.accounts.map(
          (account) =>
            `${account.label} · ${account.bank} ${account.number} · ${account.holder}`,
        ),
      },
      clear: {
        kind: "clear",
      },
    };
  }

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
    const scrollContainer = parent.parentElement;

    if (scrollContainer) {
      scrollContainer.scrollTop = scrollContainer.scrollHeight;
      return;
    }

    parent.lastElementChild?.scrollIntoView({ block: "nearest" });
  }

  function appendLine(parent, text, className = "") {
    const line = document.createElement("div");
    line.textContent = text;

    if (className) {
      line.className = className;
    }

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

    async function holdCompletedCommand() {
      if (options.flashDuration > 0) {
        elements.prompt.classList.add("terminal-prompt--flash");
        await sleep(options.flashDuration);
        elements.prompt.classList.remove("terminal-prompt--flash");
      }

      await sleep(options.commandPause);
    }

    function renderWelcome() {
      appendLine(elements.output, buildWeddingCakeArt(config), "ascii-cake");
      appendLine(
        elements.output,
        `${config.couple.groom} & ${config.couple.bride}`,
      );
      appendLine(elements.output, "WELCOME TO OUR WEDDING");
      appendLine(
        elements.output,
        "Choose a command to continue_",
        "output--muted",
      );
    }

    function renderResult(result) {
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
        appendLink(
          elements.output,
          result.label,
          result.href,
          "output-link",
        );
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
    }

    async function start() {
      const sshCommand = formatSshTarget(config.wedding.date);
      await typeText(elements.prompt, sshCommand, options.typingDelay);
      await holdCompletedCommand();
      appendLine(
        elements.output,
        `guest@mobile ~ % ${sshCommand}`,
        "output--muted",
      );
      elements.prompt.textContent = "";
      await sleep(options.lineDelay);
      appendLine(
        elements.output,
        "Connecting to wedding server...",
        "output--muted",
      );
      await sleep(options.lineDelay);
      appendLine(elements.output, "Authorized ✓", "output--accent");
      await sleep(options.lineDelay);
      renderWelcome();
      elements.controls.hidden = false;
    }

    function execute(command) {
      if (!commands[command]) {
        return Promise.resolve();
      }

      queue = queue.then(async () => {
        elements.controls.setAttribute("aria-busy", "true");
        await typeText(elements.prompt, command, options.typingDelay);
        await holdCompletedCommand();
        appendLine(
          elements.output,
          `guest@mobile ~ % ${command}`,
          "output--muted",
        );
        elements.prompt.textContent = "";
        renderResult(commands[command]);
        elements.controls.removeAttribute("aria-busy");
      });

      return queue;
    }

    return { start, execute };
  }

  const api = {
    validateConfig,
    formatSshTarget,
    sanitizePhone,
    formatCakeDate,
    buildWeddingCakeArt,
    getTimingOptions,
    createCommandRegistry,
    createTerminalController,
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }

  globalScope.TerminalWedding = api;

  if (typeof document !== "undefined") {
    document.addEventListener("DOMContentLoaded", () => {
      const output = document.getElementById("terminal-output");
      const prompt = document.getElementById("terminal-prompt");
      const controls = document.getElementById("command-list");
      const config = globalScope.WEDDING_CONFIG;
      const errors = validateConfig(config);

      if (errors.length > 0) {
        errors.forEach((path) => {
          appendLine(output, `config error: ${path}`, "output--error");
        });
        return;
      }

      const reducedMotion = globalScope.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      const controller = createTerminalController(
        { output, prompt, controls },
        config,
        getTimingOptions(reducedMotion),
      );

      controls.addEventListener("click", (event) => {
        const button = event.target.closest("[data-command]");
        if (button) {
          controller.execute(button.dataset.command);
        }
      });

      controller.start();
    });
  }
})(typeof window !== "undefined" ? window : globalThis);
