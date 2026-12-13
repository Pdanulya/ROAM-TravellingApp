import { useState } from "react";
import { Image, Linking, Pressable, ScrollView, View } from "react-native";
import Feather from "@expo/vector-icons/Feather";
import { Alert } from "../alerts";
import { usePlaceQuery } from "../countries/api";
import type { Country } from "../countries/model";
import type { Entry } from "../journal/model";
import { saveEntry } from "../journal/store";
import { Button, Input, row, space, T, useColors } from "../ui";
import {
  dayDate,
  duration,
  featured,
  move,
  notes,
  routesFor,
  schedule,
  type Plan,
  type Stop,
} from "./model";
import { TripDate } from "./TripDate";
import currencies from "./currencies.json";

const covers: Record<string, number> = {
  JPN: require("../../assets/trips/JPN.jpg"),
  LKA: require("../../assets/trips/LKA.jpg"),
  IND: require("../../assets/trips/IND.jpg"),
  ITA: require("../../assets/trips/ITA.jpg"),
  USA: require("../../assets/trips/USA.jpg"),
  FRA: require("../../assets/trips/FRA.jpg"),
};
function open(url: string) {
  Linking.openURL(url).catch(() => Alert.alert("Unable to open link"));
}
function RouteMap({ places, country }: { places: string[]; country: string }) {
  const stops = places.filter((place) => !place.startsWith("Transfer to "));
  if (stops.length < 2) return null;
  const address = (place: string) => encodeURIComponent(place + ", " + country);
  const legs = [];
  for (let i = 0; i < stops.length - 1; i += 4) {
    const segment = stops.slice(i, i + 5);
    const url =
      "https://www.google.com/maps/dir/?api=1&origin=" +
      address(segment[0]) +
      "&destination=" +
      address(segment[segment.length - 1]) +
      (segment.length > 2
        ? "&waypoints=" + segment.slice(1, -1).map(address).join("%7C")
        : "");
    legs.push(
      <Button
        key={i}
        icon="navigation"
        label={
          stops.length <= 5
            ? "View route in Google Maps"
            : "Google Maps · stops " + (i + 1) + "–" + (i + segment.length)
        }
        onPress={() => open(url)}
      />,
    );
  }
  return <>{legs}</>;
}
function map(place: string, country: string) {
  open(
    "https://www.google.com/maps/search/?api=1&query=" +
      encodeURIComponent(place + ", " + country),
  );
}
export function Inspiration({ select }: { select: (id: string) => void }) {
  const c = useColors();
  return (
    <View
      style={{
        gap: space.m,
        marginHorizontal: space.s,
        marginVertical: space.m,
      }}
    >
      <T kind="heading">Trips to inspire you</T>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: space.m }}
      >
        {Object.entries(featured).map(([id, item]) => (
          <Pressable
            key={id}
            accessibilityRole="button"
            accessibilityLabel={"Explore " + item.name}
            onPress={() => select(id)}
            style={{
              backgroundColor: c.card,
              borderRadius: 20,
              overflow: "hidden",
              width: 262,
            }}
          >
            <Image
              source={covers[id]}
              style={{ height: 136, backgroundColor: c.soft }}
            />
            <View style={{ gap: space.xs, padding: space.m }}>
              <T kind="label" color={c.accent}>
                {item.name.toUpperCase()} · {routesFor(id)[0].places.length}{" "}
                DAYS
              </T>
              <View style={row}>
                <View style={{ flex: 1 }}>
                  <T kind="heading">{item.title}</T>
                </View>
                <Feather name="arrow-up-right" size={20} color={c.accent} />
              </View>
            </View>
          </Pressable>
        ))}
      </ScrollView>
      <T kind="heading">All destinations</T>
    </View>
  );
}
export function Cover({ country }: { country: Country }) {
  const c = useColors(),
    id = country.id;
  const { data } = usePlaceQuery(country.name, { skip: !!featured[id] });
  const source =
    covers[id] ??
    (data?.thumbnail ? { uri: data.thumbnail.source } : undefined);
  const money = (currencies as Record<string, string>)[id];
  return (
    <View
      style={{ borderRadius: 24, overflow: "hidden", backgroundColor: c.soft }}
    >
      {source && (
        <Image
          source={source}
          style={{ height: 184 }}
          accessibilityLabel={country.name}
        />
      )}
      <View style={{ gap: space.s, padding: space.m }}>
        <T kind="label" color={c.accent}>
          {country.region.value.toUpperCase()}
        </T>
        <T kind="title">{country.name}</T>
        <T>{[country.capitalCity, money].filter(Boolean).join("   ·   ")}</T>
        {data?.thumbnail && <Credit title={country.name} />}
        {id === "LKA" && (
          <Button
            label="Sigiriya · Wrobell · CC BY-SA 3.0"
            icon="camera"
            onPress={() =>
              open(
                "https://commons.wikimedia.org/wiki/File:Sigiriya_(141688197).jpeg",
              )
            }
          />
        )}
      </View>
    </View>
  );
}
function Credit({ title }: { title: string }) {
  return (
    <Button
      icon="external-link"
      label="Wikipedia · article & credits"
      onPress={() =>
        open(
          "https://en.wikipedia.org/wiki/" +
            encodeURIComponent(title.replaceAll(" ", "_")),
        )
      }
    />
  );
}
function Highlight({
  place,
  country,
  add,
  added,
}: {
  place: string;
  country: string;
  add: () => void;
  added: boolean;
}) {
  const c = useColors();
  const { data, isLoading } = usePlaceQuery(place);
  const info =
    notes[place] ||
    data?.extract
      ?.split(/(?<=\.) /)
      .slice(0, 2)
      .join(" ") ||
    data?.description;
  return (
    <View
      style={{ backgroundColor: c.card, borderRadius: 18, overflow: "hidden" }}
    >
      {data?.thumbnail && (
        <Image
          source={{ uri: data.thumbnail.source }}
          accessibilityLabel={place}
          style={{ height: 172 }}
        />
      )}
      <View style={{ padding: space.m, gap: space.s }}>
        <T kind="heading">{place}</T>
        <T color={c.muted}>
          {info ||
            (isLoading
              ? "Loading guide…"
              : "Open the map to check the location and nearby sights.")}
        </T>
        <View style={row}>
          <View style={{ flex: 1 }}>
            <Button
              icon={added ? "check" : "plus"}
              label={added ? "In your plan" : "Add to plan"}
              disabled={added}
              onPress={add}
            />
          </View>
          <Button
            icon="map-pin"
            label="Map"
            onPress={() => map(place, country)}
          />
        </View>
        <Credit title={place} />
      </View>
    </View>
  );
}
export function Planner({
  country,
  entry,
  userId,
}: {
  country: Country;
  entry?: Entry;
  userId: number;
}) {
  const c = useColors();
  const routes = routesFor(country.id);
  const [selected, select] = useState(0);
  const route = routes[selected];
  const plan = entry?.plan ?? { stops: [] };
  const stops = plan.stops;
  const [custom, setCustom] = useState("");
  const [targetDay, setTargetDay] = useState<number | null>(null);
  const destination = custom.trim().replace(/\s+/g, " ");
  const alreadyPlanned = (place: string) =>
    stops.some((stop) => stop.place.toLowerCase() === place.toLowerCase());
  const suggestions = Array.from(
    new Set(routes.flatMap((r) => r.places)),
  ).filter(
    (place) =>
      !place.startsWith("Transfer to ") &&
      !alreadyPlanned(place) &&
      place.toLowerCase().includes(destination.toLowerCase()),
  );
  const [mode, setMode] = useState<"ideas" | "plan">(
    stops.length || plan.start ? "plan" : "ideas",
  );
  const days = duration(stops);
  const completed = stops.filter((s) => s.done).length;
  function save(next: Plan) {
    try {
      saveEntry(userId, { ...(entry ?? { country, notes: [] }), plan: next });
      return true;
    } catch {
      Alert.alert("Could not save your itinerary. Check device storage.");
      return false;
    }
  }
  function update(items: Stop[]) {
    return save({ ...plan, stops: items });
  }
  function add(place: string, day = days + 1) {
    if (alreadyPlanned(place)) {
      Alert.alert("Already in your plan");
      return;
    }
    if (update(move(stops, place, day))) {
      setCustom("");
      setTargetDay(null);
      setMode("plan");
    }
  }
  function useRoute() {
    function apply() {
      if (update(schedule(route.places))) setMode("plan");
    }
    if (stops.length)
      Alert.alert(
        "Replace this itinerary?",
        "Your existing stops and progress will be replaced. Your journal and start date will stay.",
        [
          { text: "Cancel", style: "cancel" },
          { text: "Replace", onPress: apply },
        ],
      );
    else apply();
  }
  const panel = {
    padding: space.m,
    backgroundColor: c.card,
    borderRadius: 20,
    gap: space.m,
  };
  return (
    <View style={{ gap: space.m }}>
      <View style={row}>
        {(["ideas", "plan"] as const).map((key) => (
          <View key={key} style={{ flex: 1 }}>
            <Button
              primary={key === mode}
              icon={key === "ideas" ? "compass" : "calendar"}
              label={
                key === "ideas"
                  ? "Itineraries"
                  : "My plan (" + stops.length + ")"
              }
              onPress={() => {
                setTargetDay(null);
                setMode(key);
              }}
            />
          </View>
        ))}
      </View>
      {targetDay !== null ? (
        <View style={panel}>
          <View style={row}>
            <View style={{ flex: 1 }}>
              <T kind="heading">Add a destination in {country.name}</T>
            </View>
            <Button
              compact
              icon="x"
              label="Cancel destination"
              onPress={() => {
                setTargetDay(null);
                setCustom("");
              }}
            />
          </View>
          <Input
            label="DESTINATION"
            placeholder="Enter a city, attraction or activity"
            value={custom}
            onChangeText={setCustom}
            maxLength={100}
            error={
              alreadyPlanned(destination)
                ? "This destination is already in your plan."
                : undefined
            }
          />
          {suggestions.length > 0 && (
            <>
              <T kind="label" color={c.muted}>
                SUGGESTED PLACES
              </T>
              <View style={[row, { flexWrap: "wrap" }]}>
                {suggestions.map((place) => (
                  <Button
                    key={place}
                    icon={place === destination ? "check" : "map-pin"}
                    label={place}
                    onPress={() => setCustom(place)}
                  />
                ))}
              </View>
            </>
          )}
          <View style={[row, { justifyContent: "space-between" }]}>
            <Button
              compact
              icon="minus"
              label="Earlier trip day"
              disabled={targetDay === 1}
              onPress={() => setTargetDay(targetDay - 1)}
            />
            <View style={{ alignItems: "center", flex: 1 }}>
              <T kind="heading">Day {targetDay}</T>
              <T color={c.muted}>
                {dayDate(plan.start, targetDay) ||
                  (targetDay > days ? "New day" : "Existing trip day")}
              </T>
            </View>
            <Button
              compact
              icon="plus"
              label="Later trip day"
              disabled={targetDay === 365}
              onPress={() => setTargetDay(targetDay + 1)}
            />
          </View>
          {!entry && (
            <T color={c.muted}>
              Your first destination saves {country.name} to Favourites.
            </T>
          )}
          <Button
            primary
            icon="plus-circle"
            label={"Add to day " + targetDay}
            disabled={!destination || alreadyPlanned(destination)}
            onPress={() => add(destination, targetDay)}
          />
        </View>
      ) : (
        <>
          <Button
            primary
            icon="map-pin"
            label="Add destination"
            onPress={() => setTargetDay(Math.min(365, days + 1))}
          />
          {mode === "ideas" ? (
            <>
              <T kind="heading">Suggested itineraries</T>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ gap: space.s }}
              >
                {routes.map((r, i) => (
                  <Button
                    key={r.title}
                    icon={i === selected ? "check-circle" : "circle"}
                    label={r.title}
                    primary={i === selected}
                    onPress={() => select(i)}
                  />
                ))}
              </ScrollView>
              <View style={panel}>
                <T kind="label" color={c.accent}>
                  {route.places.length} DAYS / {route.title.toUpperCase()}
                </T>
                <T color={c.muted}>{route.tip}</T>
                <RouteMap places={route.places} country={country.name} />
                {route.places.map((name, i) => (
                  <View key={name} style={row}>
                    <T kind="label" color={c.accent}>
                      DAY {i + 1}
                    </T>
                    <View style={{ flex: 1 }}>
                      <T>{name}</T>
                    </View>
                  </View>
                ))}
                <Button
                  primary
                  icon="calendar"
                  label={
                    stops.length
                      ? "Replace plan with route"
                      : "Use this itinerary"
                  }
                  onPress={useRoute}
                />
                {!entry && (
                  <T color={c.muted}>
                    Starting a plan saves {country.name} to Favourites.
                  </T>
                )}
              </View>
              <T kind="heading">Explore the stops</T>
              {route.places
                .filter((p) => !p.startsWith("Transfer to "))
                .map((place) => (
                  <Highlight
                    key={place}
                    place={place}
                    country={country.name}
                    added={alreadyPlanned(place)}
                    add={() => add(place)}
                  />
                ))}
            </>
          ) : (
            <>
              <View style={panel}>
                <T kind="heading">
                  {days
                    ? days +
                      " " +
                      (days === 1 ? "day" : "days") +
                      " in " +
                      country.name
                    : "Start your trip"}
                </T>
                {days > 0 && (
                  <>
                    <T color={c.accent}>
                      {completed} of {stops.length} complete · Saved to
                      Favourites
                    </T>
                    <View
                      style={{
                        height: 6,
                        borderRadius: 3,
                        backgroundColor: c.soft,
                      }}
                    >
                      <View
                        style={{
                          width: `${(100 * completed) / stops.length}%`,
                          height: 6,
                          borderRadius: 3,
                          backgroundColor: c.accent,
                        }}
                      />
                    </View>
                  </>
                )}
                <TripDate
                  value={plan.start}
                  onSave={(start) => save({ ...plan, start })}
                />
              </View>
              <RouteMap
                places={stops.map((s) => s.place)}
                country={country.name}
              />
              <T color={c.muted}>
                Use the arrows to change days. Stops on the same day are grouped
                together. Changes save automatically.
              </T>
              {stops.map((s, i) => (
                <View key={s.place} style={panel}>
                  {s.day !== stops[i - 1]?.day && (
                    <T kind="label" color={c.accent}>
                      DAY {s.day} {dayDate(plan.start, s.day)}
                    </T>
                  )}
                  <T kind="heading">{s.place}</T>
                  <View style={[row, { flexWrap: "wrap" }]}>
                    <Button
                      compact
                      icon={s.done ? "check-square" : "square"}
                      primary={s.done}
                      label={(s.done ? "Undo " : "Complete ") + s.place}
                      onPress={() =>
                        update(
                          stops.map((item) =>
                            item === s ? { ...item, done: !item.done } : item,
                          ),
                        )
                      }
                    />
                    <Button
                      compact
                      icon="arrow-up"
                      label="Previous day"
                      disabled={s.day === 1}
                      onPress={() => update(move(stops, s.place, s.day - 1))}
                    />
                    <Button
                      compact
                      icon="arrow-down"
                      label="Next day"
                      disabled={s.day === 365}
                      onPress={() => update(move(stops, s.place, s.day + 1))}
                    />
                    {!s.place.startsWith("Transfer to ") && (
                      <Button
                        compact
                        icon="map-pin"
                        label="View map"
                        onPress={() => map(s.place, country.name)}
                      />
                    )}
                    <Button
                      compact
                      icon="trash-2"
                      label={"Remove " + s.place}
                      onPress={() => update(stops.filter((item) => item !== s))}
                    />
                  </View>
                </View>
              ))}
            </>
          )}
        </>
      )}
    </View>
  );
}
