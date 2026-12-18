import { menuLinks, officeFor } from "./chrome";

test("menu preserves editor order and normalizes previous destinations", () => {
  const navigationLinks = ["/products", "/", "https://example.org", "//other", "javascript:alert(1)", "/\\other"]
    .map(path => ({ label: path, path }));
  expect(menuLinks({ navigationLinks }, []).map(item => item.path))
    .toEqual(["/our-products", "/home", "https://example.org"]);
});

test("fallback links work on nested product pages", () => {
  expect(menuLinks(null, [{ path: "./news" }])[0].path).toBe("/news");
});

test("office selection survives reordering and falls back after removal", () => {
  const rows = [{ name: "Muscat", id: "a" }, { name: "Dubai - UAE", id: "b" }];
  expect(officeFor(rows, "a")).toBe(rows[0]);
  expect(officeFor([...rows].reverse(), "a")).toBe(rows[0]);
  expect(officeFor(rows, "removed")).toBe(rows[1]);
});
