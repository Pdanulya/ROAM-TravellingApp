import { useState } from "react";
import { Image, View } from "react-native";
import { Alert } from "../alerts";
import type { Country } from "../countries/model";
import { Button, Input, space, T, useColors, row } from "../ui";
import { saveNote, removeNote, noteLimit, type Entry } from "./model";
import { discard, photoUri, pickPhoto } from "./photos";
import { saveEntry, deleteEntry, store } from "./store";

export function Favourite({
  country,
  entry,
  userId,
  compact = false,
}: {
  country: Country;
  entry?: Entry;
  userId: number;
  compact?: boolean;
}) {
  function toggle() {
    try {
      if (entry) {
        deleteEntry(userId, country.id);
        discard(entry.photo);
      } else saveEntry(userId, { country, notes: [] });
    } catch {
      Alert.alert("Could not update favourites. Check available storage.");
    }
  }
  function press() {
    if (entry?.photo || entry?.notes.length || entry?.plan) {
      Alert.alert(
        "Remove " + country.name + "?",
        "Your itinerary, notes and saved photo will also be removed.",
        [
          { text: "Cancel", style: "cancel" },
          { text: "Remove", style: "destructive", onPress: toggle },
        ],
      );
    } else toggle();
  }
  return (
    <Button
      compact={compact}
      primary={!!entry}
      icon={entry ? "check" : "heart"}
      label={
        (entry ? "Remove from favourites" : "Add to favourites") +
        (compact ? " · " + country.name : "")
      }
      onPress={press}
    />
  );
}

export function Journal({ entry, userId }: { entry: Entry; userId: number }) {
  const c = useColors();
  const [expanded, setExpanded] = useState(false);
  const [editing, setEditing] = useState<string>();
  const [editText, setEditText] = useState("");
  const [draft, setDraft] = useState(""),
    [busy, setBusy] = useState(false);
  function update(next: Entry) {
    try {
      saveEntry(userId, next);
      if (next.photo !== entry.photo) discard(entry.photo);
      return true;
    } catch {
      if (next.photo !== entry.photo) discard(next.photo);
      Alert.alert("Could not save. Check device storage.");
      return false;
    }
  }
  async function attach(camera: boolean) {
    setBusy(true);
    try {
      const name = await pickPhoto(camera);
      const latest = store.getState().journal[entry.country.id];
      if (name && latest) update({ ...latest, photo: name });
      else if (name) discard(name);
    } catch {
      Alert.alert(
        "Photo unavailable",
        "Check device permissions and storage, or try another image.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <View
      style={{
        backgroundColor: c.card,
        padding: space.m,
        borderRadius: 22,
        gap: space.m,
      }}
    >
      <Button
        icon={expanded ? "chevron-up" : "book-open"}
        label={"Notes (" + entry.notes.length + ") & photo"}
        onPress={() => setExpanded(!expanded)}
      />
      {expanded && (
        <>
          <Input
            label={"NEW NOTE   " + draft.length + " / " + noteLimit}
            multiline
            maxLength={noteLimit}
            textAlignVertical="top"
            value={draft}
            placeholder="What would you love to do here?"
            onChangeText={setDraft}
          />
          <Button
            disabled={busy || !draft.trim()}
            primary
            icon="save"
            label="Save note"
            onPress={() => {
              if (update(saveNote(entry, draft))) setDraft("");
            }}
          />
          <T kind="heading">Saved notes</T>
          {!entry.notes.length && (
            <T color={c.muted}>
              Your notes for {entry.country.name} will appear here.
            </T>
          )}
          {entry.notes.map((note, index) => (
            <View
              key={note.id}
              style={{
                backgroundColor: c.bg,
                borderRadius: 16,
                padding: space.m,
                gap: space.s,
              }}
            >
              <T color={c.muted}>
                {note.createdAt
                  ? new Date(note.createdAt).toLocaleString()
                  : "Previous note"}
              </T>
              {editing === note.id ? (
                <>
                  <Input
                    label="EDIT NOTE"
                    multiline
                    maxLength={noteLimit}
                    value={editText}
                    onChangeText={setEditText}
                  />
                  <Button
                    primary
                    icon="save"
                    label="Save changes"
                    disabled={busy || !editText.trim()}
                    onPress={() => {
                      if (update(saveNote(entry, editText, note.id)))
                        setEditing(undefined);
                    }}
                  />
                  <Button
                    icon="x"
                    label="Cancel"
                    onPress={() => setEditing(undefined)}
                  />
                </>
              ) : (
                <>
                  <T>{note.text}</T>
                  <View style={[row, { justifyContent: "flex-end" }]}>
                    <Button
                      compact
                      disabled={busy || !!editing}
                      icon="edit-3"
                      label={"Edit note " + (index + 1)}
                      onPress={() => {
                        setEditing(note.id);
                        setEditText(note.text);
                      }}
                    />
                    <Button
                      compact
                      disabled={busy}
                      icon="trash-2"
                      label={"Delete note " + (index + 1)}
                      onPress={() =>
                        Alert.alert(
                          "Delete this note?",
                          "Your other notes and photo will stay.",
                          [
                            { text: "Cancel", style: "cancel" },
                            {
                              text: "Delete",
                              style: "destructive",
                              onPress: () => update(removeNote(entry, note.id)),
                            },
                          ],
                        )
                      }
                    />
                  </View>
                </>
              )}
            </View>
          ))}
          {entry.photo && (
            <Image
              accessibilityLabel="My travel photo"
              source={{ uri: photoUri(entry.photo) }}
              style={{ width: "100%", aspectRatio: 1.4, borderRadius: 16 }}
            />
          )}
          <T kind="label" color={c.muted}>
            {entry.photo ? "REPLACE PHOTO" : "ADD A PHOTO"}
          </T>
          <Button
            disabled={busy}
            icon="camera"
            label="Take photo"
            onPress={() => attach(true)}
          />
          <Button
            disabled={busy}
            icon="image"
            label="Choose from gallery"
            onPress={() => attach(false)}
          />
          {entry.photo && (
            <Button
              disabled={busy}
              icon="trash-2"
              label="Remove photo"
              onPress={() => update({ ...entry, photo: undefined })}
            />
          )}
        </>
      )}
    </View>
  );
}
