import {
  configureStore,
  createSlice,
  type PayloadAction,
} from "@reduxjs/toolkit";
import { useSelector } from "react-redux";
import { write, remove, records } from "./storage";
import { countriesApi } from "../countries/api";
import { entryKey, readEntry, type Entry, type Journal } from "./model";
export { nightMode } from "./storage";

const journal = createSlice({
  name: "journal",
  initialState: {} as Journal,
  reducers: {
    replace: (_, action: PayloadAction<Journal>) => action.payload,
    put: (state, { payload }: PayloadAction<Entry>) => {
      state[payload.country.id] = payload;
    },
    remove: (state, { payload }: PayloadAction<string>) => {
      delete state[payload];
    },
  },
});
export const store = configureStore({
  reducer: {
    journal: journal.reducer,
    [countriesApi.reducerPath]: countriesApi.reducer,
  },
  middleware: (getDefault) => getDefault().concat(countriesApi.middleware),
});
export const useEntries = () =>
  useSelector((state: ReturnType<typeof store.getState>) => state.journal);
export function saveMode(night: boolean) {
  write("night", String(night));
}
export function loadJournal(userId: number) {
  const rows = records(entryKey(userId, ""));
  const entries: Journal = {};
  for (const row of rows) {
    const entry = readEntry(row.value);
    entries[entry.country.id] = entry;
  }
  store.dispatch(journal.actions.replace(entries));
}
export function clearJournal() {
  store.dispatch(journal.actions.replace({}));
}
export function saveEntry(userId: number, entry: Entry) {
  write(entryKey(userId, entry.country.id), JSON.stringify(entry));
  store.dispatch(journal.actions.put(entry));
}
export function deleteEntry(userId: number, id: string) {
  remove(entryKey(userId, id));
  store.dispatch(journal.actions.remove(id));
}
