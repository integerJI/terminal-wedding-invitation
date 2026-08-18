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

    return invalid;
  }

  function formatSshTarget(dateText) {
    const datePart = dateText.slice(0, 10).replaceAll("-", ".");
    return `ssh wedding@${datePart}`;
  }

  function sanitizePhone(phone) {
    return phone.replace(/[^+\d]/g, "");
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
      clear: {
        kind: "clear",
      },
    };
  }

  const api = {
    validateConfig,
    formatSshTarget,
    sanitizePhone,
    createCommandRegistry,
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }

  globalScope.TerminalWedding = api;
})(typeof window !== "undefined" ? window : globalThis);
