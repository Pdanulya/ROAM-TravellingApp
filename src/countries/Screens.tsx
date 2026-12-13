import { useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  View,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Feather from "@expo/vector-icons/Feather";
import { useNavigation } from "@react-navigation/native";
import type {
  NativeStackNavigationProp,
  NativeStackScreenProps,
} from "@react-navigation/native-stack";
import { Favourite, Journal } from "../journal/Journal";
import { useEntries } from "../journal/store";
import { useAccount, type StackRoutes } from "../navigation";
import { Button, Input, row, space, T, useColors, dark } from "../ui";
import { useCountriesQuery, useCountryQuery } from "./api";
import { matches, type Country } from "./model";
import { Cover, Inspiration, Planner } from "../planner/Planner";
import { duration } from "../planner/model";

function Flag({
  country,
  large = false,
}: {
  country: Country;
  large?: boolean;
}) {
  const c = useColors();
  const [failed, setFailed] = useState(false);
  const width = large ? 112 : 56;
  return failed ? (
    <Feather name="globe" size={36} color={c.accent} />
  ) : (
    <Image
      accessibilityLabel={country.name + " flag"}
      onError={() => setFailed(true)}
      source={{
        uri:
          "https://flagcdn.com/w320/" + country.iso2Code.toLowerCase() + ".png",
      }}
      resizeMode="contain"
      style={{ width, height: width * 0.68 }}
    />
  );
}
function Failure({ retry }: { retry: () => void }) {
  const c = useColors();
  return (
    <View style={{ padding: space.m, gap: space.s }}>
      <T color={c.error}>Couldn’t load country data. Check your connection.</T>
      <Button icon="refresh-cw" label="Retry" onPress={retry} />
    </View>
  );
}
export function Home() {
  return <List saved={false} />;
}
export function Favourites() {
  return <List saved />;
}
function List({ saved }: { saved: boolean }) {
  const c = useColors(),
    { user, toggleMode, logout } = useAccount();
  const navigation = useNavigation<NativeStackNavigationProp<StackRoutes>>();
  const entries = useEntries();
  const [query, setQuery] = useState("");
  const { data, isLoading, isError, isFetching, refetch } = useCountriesQuery(
    undefined,
    { skip: saved },
  );
  const values = Object.values(entries);
  const countries = (
    saved ? values.map((e) => e.country) : (data ?? [])
  ).filter((item) => matches(item, query));
  const columns = useWindowDimensions().width >= 760 ? 2 : 1;
  return (
    <SafeAreaView
      edges={["top", "left", "right"]}
      style={{ flex: 1, backgroundColor: c.bg }}
    >
      <View style={{ padding: space.m, gap: space.m }}>
        <View style={row}>
          <Feather name="compass" color={c.accent} size={30} />
          <View style={{ flex: 1 }}>
            <T kind="label" color={c.accent}>
              ROAM
            </T>
            <T>Hi, {user.firstName}</T>
          </View>
          <Button
            compact
            label="Switch theme"
            icon={c === dark ? "sun" : "moon"}
            onPress={toggleMode}
          />
          <Button compact label="Sign out" icon="log-out" onPress={logout} />
        </View>
        <View>
          <T kind="title">{saved ? "Favourites" : "Explore the world"}</T>
          <T color={c.muted}>
            {saved
              ? values.length + " saved places"
              : "Choose a route and make it your own"}
          </T>
        </View>
        <Input
          label="SEARCH"
          placeholder="Country, capital or region"
          value={query}
          onChangeText={setQuery}
          autoCorrect={false}
          clearButtonMode="while-editing"
        />
      </View>
      <FlatList
        key={columns}
        numColumns={columns}
        data={countries}
        keyboardShouldPersistTaps="handled"
        keyExtractor={(item) => item.id}
        refreshing={!saved && isFetching && !isLoading}
        onRefresh={saved ? undefined : refetch}
        contentContainerStyle={{
          paddingHorizontal: space.s,
          paddingBottom: space.l,
        }}
        ListHeaderComponent={
          !saved && isError ? (
            <Failure retry={refetch} />
          ) : !saved && !query.trim() ? (
            <Inspiration
              select={(id) => navigation.navigate("Details", { id })}
            />
          ) : null
        }
        ListEmptyComponent={
          <View style={{ padding: space.l }}>
            {!saved && isLoading ? (
              <ActivityIndicator color={c.accent} />
            ) : !saved && isError ? null : (
              <T color={c.muted}>
                {query
                  ? "No matches. Try another country or capital."
                  : saved
                    ? "Tap a heart on Home to save your first place."
                    : "No countries available."}
              </T>
            )}
          </View>
        }
        renderItem={({ item }) => {
          const entry = entries[item.id];
          return (
            <View
              style={[
                row,
                {
                  flex: 1,
                  marginHorizontal: space.s,
                  marginVertical: 6,
                  padding: space.m,
                  borderRadius: 20,
                  backgroundColor: c.card,
                  borderWidth: 1,
                  borderColor: c.line,
                },
              ]}
            >
              <Pressable
                accessibilityRole="button"
                onPress={() => navigation.navigate("Details", { id: item.id })}
                style={[row, { flex: 1, minHeight: 68, gap: space.m }]}
              >
                <Flag country={item} />
                <View style={{ flex: 1, gap: space.xs }}>
                  <T kind="heading">{item.name}</T>
                  <T color={c.muted}>{item.capitalCity || item.region.value}</T>
                  {!!entry?.plan?.stops.length && (
                    <T color={c.accent}>
                      {duration(entry.plan.stops)} days ·{" "}
                      {entry.plan.stops.filter((s) => s.done).length}/
                      {entry.plan.stops.length} done {entry.plan.start}
                    </T>
                  )}
                  {saved && entry && (
                    <View style={row}>
                      {!!entry.notes.length && (
                        <Feather name="edit-3" color={c.accent} size={16} />
                      )}
                      {!!entry.photo && (
                        <Feather name="image" color={c.accent} size={16} />
                      )}
                    </View>
                  )}
                </View>
              </Pressable>
              <Favourite
                compact
                userId={user.id}
                country={item}
                entry={entry}
              />
            </View>
          );
        }}
      />
    </SafeAreaView>
  );
}

export function Details({
  route,
  navigation,
}: NativeStackScreenProps<StackRoutes, "Details">) {
  const { id } = route.params;
  const { user } = useAccount(),
    c = useColors();
  const entry = useEntries()[id];
  const { currentData, isError, refetch } = useCountryQuery(id);
  const country = currentData ?? entry?.country;
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{
            width: "100%",
            alignSelf: "center",
            maxWidth: 680,
            padding: space.m,
            gap: space.m,
          }}
        >
          <View style={row}>
            <Button
              compact
              icon="arrow-left"
              label="Back"
              onPress={() => navigation.goBack()}
            />
            <T kind="label" color={c.muted}>
              COUNTRY GUIDE
            </T>
          </View>
          {isError && <Failure retry={refetch} />}
          {!country && !isError && <ActivityIndicator color={c.accent} />}
          {country && (
            <>
              <Cover country={country} />
              <Favourite userId={user.id} country={country} entry={entry} />
              {entry && <Journal key={id} userId={user.id} entry={entry} />}
              <Planner
                key={"plan" + id + Boolean(entry)}
                country={country}
                entry={entry}
                userId={user.id}
              />
              <View
                style={{
                  gap: space.m,
                  padding: space.l,
                  borderRadius: 22,
                  backgroundColor: c.card,
                }}
              >
                {Object.entries({
                  CAPITAL: country.capitalCity,
                  "COUNTRY CODE": country.id,
                  "CAPITAL COORDINATES":
                    country.latitude && country.longitude
                      ? country.latitude + ", " + country.longitude
                      : "",
                }).map(([label, value]) => (
                  <View key={label}>
                    <T kind="label" color={c.muted}>
                      {label}
                    </T>
                    <T>{value || "Unavailable"}</T>
                  </View>
                ))}
                <T color={c.muted}>Source · World Bank</T>
              </View>
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
