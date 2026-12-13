import type { Country } from "../countries/model";
import type { Plan } from "../planner/model";
export type Note = { id: string; text: string; createdAt?: number };
export type Entry = {
  country: Country;
  notes: Note[];
  photo?: string;
  plan?: Plan;
};
export type Journal = Record<string, Entry>;
export const noteLimit = 280;
export function readEntry(value: string): Entry {
  const { note, notes, ...entry } = JSON.parse(value) as Omit<
    Entry,
    "notes"
  > & { note?: string; notes?: Note[] };
  return {
    ...entry,
    notes: notes ?? (note?.trim() ? [{ id: "original", text: note }] : []),
  };
}
export function saveNote(entry: Entry, draft: string, id?: string): Entry {
  const text = draft.trim().slice(0, noteLimit);
  if (!text) return entry;
  if (id)
    return {
      ...entry,
      notes: entry.notes.map((n) => (n.id === id ? { ...n, text } : n)),
    };
  const createdAt = Date.now();
  let nextId = String(createdAt);
  while (entry.notes.some((note) => note.id === nextId)) nextId += "-";
  return { ...entry, notes: [{ id: nextId, text, createdAt }, ...entry.notes] };
}
export function removeNote(entry: Entry, id: string): Entry {
  return { ...entry, notes: entry.notes.filter((n) => n.id !== id) };
}
export function entryKey(userId: number, id: string) {
  return "journal/" + userId + "/" + id;
}
