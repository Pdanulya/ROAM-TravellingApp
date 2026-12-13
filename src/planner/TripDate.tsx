import { useState } from "react";
import { Modal, Pressable, ScrollView, View } from "react-native";
import { Button, row, space, T, useColors } from "../ui";

function iso(date: Date) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}
function format(value: string) {
  return new Date(value + "T12:00:00").toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
export function TripDate({
  value,
  onSave,
}: {
  value?: string;
  onSave: (date?: string) => boolean;
}) {
  const c = useColors();
  const [visible, show] = useState(false);
  const [month, setMonth] = useState(() => new Date());
  const year = month.getFullYear(),
    index = month.getMonth();
  const offset = (new Date(year, index, 1).getDay() + 6) % 7;
  const count = new Date(year, index + 1, 0).getDate();
  const today = iso(new Date());
  function change(delta: number) {
    setMonth(new Date(year, index + delta, 1));
  }
  function choose(date?: string) {
    if (onSave(date)) show(false);
  }
  return (
    <View style={{ gap: space.s }}>
      <T kind="label" color={c.muted}>
        TRIP START DATE
      </T>
      <Button
        icon="calendar"
        label={value ? format(value) : "Choose start date"}
        onPress={() => {
          setMonth(value ? new Date(value + "T12:00:00") : new Date());
          show(true);
        }}
      />
      <Modal
        visible={visible}
        transparent
        animationType="fade"
        onRequestClose={() => show(false)}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: "#001F2588",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <ScrollView
            style={{
              width: "100%",
              maxWidth: 420,
              maxHeight: "90%",
              flexGrow: 0,
              borderRadius: 24,
              backgroundColor: c.card,
            }}
            contentContainerStyle={{ paddingVertical: space.m, gap: space.s }}
          >
            <View
              style={[
                row,
                { paddingHorizontal: space.m, justifyContent: "space-between" },
              ]}
            >
              <T kind="heading">Choose start date</T>
              <Button
                compact
                icon="x"
                label="Close calendar"
                onPress={() => show(false)}
              />
            </View>
            <View
              style={[
                row,
                { justifyContent: "space-between", paddingHorizontal: space.s },
              ]}
            >
              <Button
                compact
                icon="chevron-left"
                label="Previous month"
                onPress={() => change(-1)}
              />
              <T kind="heading">
                {month.toLocaleDateString("en-GB", {
                  month: "long",
                  year: "numeric",
                })}
              </T>
              <Button
                compact
                icon="chevron-right"
                label="Next month"
                onPress={() => change(1)}
              />
            </View>
            <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
              {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((label) => (
                <View
                  key={label}
                  style={{ width: "14.2857%", alignItems: "center" }}
                >
                  <T kind="label" color={c.muted}>
                    {label}
                  </T>
                </View>
              ))}
              {Array.from({ length: offset + count }, (_, i) => {
                const day = i - offset + 1;
                if (day < 1)
                  return <View key={i} style={{ width: "14.2857%" }} />;
                const key = iso(new Date(year, index, day));
                return (
                  <Pressable
                    key={i}
                    accessibilityRole="button"
                    accessibilityLabel={format(key)}
                    accessibilityState={{ selected: key === value }}
                    onPress={() => choose(key)}
                    style={{
                      width: "14.2857%",
                      minHeight: 48,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <View
                      style={{
                        width: 42,
                        height: 42,
                        borderRadius: 21,
                        alignItems: "center",
                        justifyContent: "center",
                        backgroundColor:
                          key === value
                            ? c.accent
                            : key === today
                              ? c.soft
                              : c.card,
                      }}
                    >
                      <T color={key === value ? c.bg : c.ink}>{day}</T>
                    </View>
                  </Pressable>
                );
              })}
            </View>
            <View style={{ gap: space.s, paddingHorizontal: space.m }}>
              <Button icon="sun" label="Today" onPress={() => choose(today)} />
              {value && (
                <Button
                  icon="x-circle"
                  label="Clear date"
                  onPress={() => choose()}
                />
              )}
            </View>
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}
