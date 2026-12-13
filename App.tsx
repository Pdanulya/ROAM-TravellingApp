import { useEffect, useState } from "react";
import { ActivityIndicator, StatusBar, View } from "react-native";
import { Alert } from "./src/alerts";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { Provider } from "react-redux";
import {
  DarkTheme,
  DefaultTheme,
  NavigationContainer,
} from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import Feather from "@expo/vector-icons/Feather";
import { Auth } from "./src/auth/Auth";
import { restore, signOut, type User } from "./src/auth/session";
import { Home, Favourites, Details } from "./src/countries/Screens";
import {
  loadJournal,
  clearJournal,
  store,
  nightMode,
  saveMode,
} from "./src/journal/store";
import { Account, type TabRoutes, type StackRoutes } from "./src/navigation";
import { Button, T, Palette, light, dark, useColors, space } from "./src/ui";

const Tabs = createBottomTabNavigator<TabRoutes>();
const Stack = createNativeStackNavigator<StackRoutes>();
function Explore() {
  const c = useColors();
  return (
    <Tabs.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: c.accent,
        tabBarInactiveTintColor: c.muted,
        tabBarStyle: { backgroundColor: c.card, minHeight: 56 },
        tabBarIcon: ({ color }) => (
          <Feather
            name={route.name === "Home" ? "compass" : "heart"}
            size={22}
            color={color}
          />
        ),
      })}
    >
      <Tabs.Screen name="Home" component={Home} />
      <Tabs.Screen name="Favourites" component={Favourites} />
    </Tabs.Navigator>
  );
}
export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [night, setNight] = useState(false),
    [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const c = night ? dark : light;
  function enter(account: User | null) {
    if (account) loadJournal(account.id);
    setUser(account);
    setStatus("ready");
  }
  function start() {
    setStatus("loading");
  }
  useEffect(() => {
    if (status !== "loading") return;
    let active = true;
    restore()
      .then((account) => {
        if (!active) return;
        setNight(nightMode());
        enter(account);
      })
      .catch(() => {
        if (active) setStatus("error");
      });
    return () => {
      active = false;
    };
  }, [status]);
  function logout() {
    Alert.alert("Sign out?", "Saved places stay on this device.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign out",
        onPress: async () => {
          try {
            await signOut();
            clearJournal();
            setUser(null);
          } catch {
            Alert.alert("Could not sign out. Try again.");
          }
        },
      },
    ]);
  }
  function toggleMode() {
    try {
      saveMode(!night);
      setNight(!night);
    } catch {
      Alert.alert("Could not save theme.");
    }
  }
  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <Palette.Provider value={c}>
          <StatusBar barStyle={night ? "light-content" : "dark-content"} />
          {status !== "ready" ? (
            <View
              style={{
                flex: 1,
                justifyContent: "center",
                backgroundColor: c.bg,
                padding: space.l,
                gap: space.m,
              }}
            >
              {status === "loading" ? (
                <ActivityIndicator color={c.accent} />
              ) : (
                <>
                  <T>Couldn’t open local storage.</T>
                  <Button label="Retry" icon="refresh-cw" onPress={start} />
                </>
              )}
            </View>
          ) : !user ? (
            <Auth onLogin={enter} />
          ) : (
            <Account.Provider value={{ user, toggleMode, logout }}>
              <NavigationContainer theme={night ? DarkTheme : DefaultTheme}>
                <Stack.Navigator screenOptions={{ headerShown: false }}>
                  <Stack.Screen name="Explore" component={Explore} />
                  <Stack.Screen name="Details" component={Details} />
                </Stack.Navigator>
              </NavigationContainer>
            </Account.Provider>
          )}
        </Palette.Provider>
      </SafeAreaProvider>
    </Provider>
  );
}
