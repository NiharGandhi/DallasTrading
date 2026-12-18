import { defaults, normalize } from "./config";

test("defaults survive missing and malformed settings", () => {
  expect(normalize(null)).toEqual(defaults);
  expect(
    normalize({
      logo: "https://external.invalid/x",
      color: "red",
      auto: "false",
      welcome: " ",
    }),
  ).toEqual(defaults);
});
test("preserves intentional changes and limits timers", () => {
  const changes = {
    logo: "/api/media/file/logo.png",
    auto: false,
    suggestions: "",
  };
  expect(normalize({ ...changes, delay: 1000 })).toEqual({
    ...defaults,
    ...changes,
    delay: 60,
  });
});
