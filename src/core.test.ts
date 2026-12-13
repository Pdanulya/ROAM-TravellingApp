import { describe, expect, test } from "@jest/globals";
import { validate } from "./auth/validation";
import { matches, parseCountries, type Country } from "./countries/model";
import { readEntry, saveNote, removeNote, entryKey } from "./journal/model";

const valid = {
  firstName: "Ann",
  username: "ann",
  password: "test1234",
  confirmPassword: "test1234",
  email: "me@example.com",
};
const sriLanka: Country = {
  id: "LKA",
  name: "Sri Lanka",
  capitalCity: "Colombo",
  iso2Code: "LK",
  region: { id: "SAS", value: "South Asia" },
  incomeLevel: { value: "Example" },
  latitude: "6",
  longitude: "79",
};
describe("Account validation", () => {
  test("registration rejects mismatched confirmation and reserved demo name", () => {
    expect(
      validate(
        { ...valid, username: "EmilyS", confirmPassword: "wrong" },
        true,
      ),
    ).toEqual({
      username: expect.any(String),
      confirmPassword: expect.any(String),
    });
  });
  test("login also accepts an email address", () => {
    expect(validate({ ...valid, username: "ANA@example.com" }, false)).toEqual(
      {},
    );
    expect(
      validate({ ...valid, username: "invalid@" }, false).username,
    ).toBeDefined();
  });
  test("rejects blank names and malformed registration addresses", () => {
    expect(validate({ ...valid, firstName: " ", email: "me@" }, true)).toEqual({
      firstName: expect.any(String),
      email: expect.any(String),
    });
  });
  test("login needs no registration-only fields", () =>
    expect(validate({ ...valid, email: "", firstName: "" }, false)).toEqual(
      {},
    ));
  test("rejects short passwords and embedded username spaces", () =>
    expect(
      Object.keys(
        validate({ ...valid, username: "a b", password: "123" }, false),
      ),
    ).toEqual(["username", "password"]));
});
test("excludes aggregate rows and sorts by country", () => {
  const data = parseCountries([
    {},
    [
      sriLanka,
      { ...sriLanka, name: "World", region: { id: "NA" } },
      { ...sriLanka, id: "ABW", name: "Aruba" },
    ],
  ]);
  expect(data.map((x) => x.id)).toEqual(["ABW", "LKA"]);
});
test("invalid responses are errors, not empty search results", () =>
  expect(() => parseCountries([{}])).toThrow());
test("search trims spaces and accepts capital or region", () => {
  expect(matches(sriLanka, " colOMbo ")).toBe(true);
  expect(matches(sriLanka, "asia")).toBe(true);
  expect(matches(sriLanka, "Paris")).toBe(false);
});
test("an old journal note survives adding another note and restarting", () => {
  const entry = readEntry(
    JSON.stringify({ country: sriLanka, note: "Kandy", photo: "first.jpg" }),
  );
  const restored = readEntry(JSON.stringify(saveNote(entry, " Ella ")));
  expect(restored.notes.map((n) => n.text)).toEqual(["Ella", "Kandy"]);
  expect(restored.photo).toBe("first.jpg");
});
test("edits and deletion target individual notes without changing the trip", () => {
  const empty = {
    country: sriLanka,
    notes: [],
    plan: { stops: [] },
    photo: "first.jpg",
  };
  const entry = saveNote(saveNote(empty, "old"), "new");
  const edited = saveNote(entry, "updated", entry.notes[1].id);
  expect(edited.notes.map((n) => n.text)).toEqual(["new", "updated"]);
  const remaining = removeNote(edited, edited.notes[0].id);
  expect(remaining.notes).toEqual([edited.notes[1]]);
  expect(removeNote(remaining, remaining.notes[0].id)).toEqual(empty);
});
test("blank notes are ignored and new notes respect the length limit", () => {
  const entry = readEntry(JSON.stringify({ country: sriLanka, note: "" }));
  expect(saveNote(entry, " ").notes).toEqual([]);
  expect(saveNote(entry, "a".repeat(300)).notes[0].text).toHaveLength(280);
});
test("two users can save the same country separately", () =>
  expect(entryKey(1, "LKA")).not.toBe(entryKey(11, "LKA")));
