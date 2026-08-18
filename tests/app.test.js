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
