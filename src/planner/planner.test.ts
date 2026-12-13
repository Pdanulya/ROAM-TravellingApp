import { test, expect } from "@jest/globals";
import { picks } from "./picks";
import currencies from "./currencies.json";
import {
  schedule,
  move,
  validDate,
  dayDate,
  routesFor,
  duration,
} from "./model";

test("all destination guides have currency codes and three distinct highlights", () => {
  expect(Object.keys(picks)).toHaveLength(217);
  expect(Object.keys(currencies).sort()).toEqual(Object.keys(picks).sort());
  for (const stops of Object.values(picks)) expect(new Set(stops).size).toBe(3);
});
test("a Tokyo to Kyoto itinerary includes a transfer day", () => {
  const stops = schedule(routesFor("JPN")[0].places);
  expect(duration(stops)).toBe(6);
  expect(stops[3]).toEqual({ day: 4, place: "Transfer to Kyoto" });
});
test("rescheduling preserves progress and never duplicates a stop", () => {
  const original = [
    { day: 1, place: "A", done: true },
    { day: 2, place: "B" },
  ];
  expect(move(original, "A", 2)).toEqual([
    original[1],
    { day: 2, place: "A", done: true },
  ]);
  expect(original[0].day).toBe(1);
});
test("calendar dates cross months, leap days and years", () => {
  expect(validDate("2027-02-29")).toBe(false);
  expect(dayDate("2028-02-28", 2)).toBe("2028-02-29");
  expect(dayDate("2027-12-31", 2)).toBe("2028-01-01");
});
