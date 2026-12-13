import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import Feather from "@expo/vector-icons/Feather";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button, Input, T, useColors, space, row } from "../ui";
import { login, registerAccount, type User } from "./session";
import { validate, type Fields } from "./validation";

const blank = {
  username: "",
  password: "",
  firstName: "",
  email: "",
  confirmPassword: "",
};
export function Auth({ onLogin }: { onLogin: (user: User) => void }) {
  const c = useColors();
  const [created, setCreated] = useState(false);
  const [register, setRegister] = useState(false),
    [fields, setFields] = useState(blank),
    [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<ReturnType<typeof validate>>({}),
    [message, setMessage] = useState("");
  function switchMode() {
    setCreated(false);
    setRegister(!register);
    setFields(blank);
    setErrors({});
    setMessage("");
  }
  async function submit(demo = false) {
    if (busy) return;
    const input = demo
      ? { ...blank, username: "emilys", password: "emilyspass" }
      : fields;
    const issues = validate(input, register);
    setCreated(false);
    setErrors(issues);
    setMessage("");
    if (Object.keys(issues).length) return;
    setBusy(true);
    try {
      if (register) {
        const result = await registerAccount(fields);
        if (!result.created)
          throw new Error(
            "Account service needs updating. Please restart the server.",
          );
        setFields({ ...blank, username: fields.email.trim() });
        setRegister(false);
        setCreated(true);
      } else onLogin(await login(input));
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Try again.");
    } finally {
      setBusy(false);
    }
  }
  function field(key: keyof Fields, label: string) {
    return (
      <Input
        key={key}
        label={label}
        error={errors[key]}
        editable={!busy}
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType={key === "email" ? "email-address" : "default"}
        secureTextEntry={key === "password" || key === "confirmPassword"}
        value={fields[key]}
        onChangeText={(value) => {
          setFields({ ...fields, [key]: value });
          setErrors({ ...errors, [key]: undefined });
        }}
      />
    );
  }
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{
            flexGrow: 1,
            justifyContent: "center",
            padding: space.l,
          }}
        >
          <View
            style={{
              width: "100%",
              maxWidth: 480,
              alignSelf: "center",
              gap: space.m,
            }}
          >
            <View style={[row, { marginBottom: space.l }]}>
              <Feather name="compass" color={c.accent} size={42} />
              <T kind="title" color={c.accent}>
                Roam
              </T>
            </View>
            <T kind="title">
              {register ? "Create an account" : "Welcome back"}
            </T>
            <T color={created ? c.accent : c.muted}>
              {register
                ? __DEV__
                  ? "Use a test email and a unique test password of at least 8 characters."
                  : "Use a unique email and a password with at least 8 characters."
                : created
                  ? "Account created. Enter your password to sign in."
                  : "Discover countries and keep a personal travel journal."}
            </T>
            {register && field("firstName", "NAME")}
            {register && field("email", "EMAIL")}
            {field("username", register ? "USERNAME" : "EMAIL OR USERNAME")}
            {field("password", "PASSWORD")}
            {register && field("confirmPassword", "CONFIRM PASSWORD")}
            {!!message && <T color={c.error}>{message}</T>}
            <Button
              disabled={busy}
              primary
              icon="arrow-right"
              label={
                busy
                  ? register
                    ? "Creating account…"
                    : "Signing in…"
                  : register
                    ? "Register"
                    : "Sign in"
              }
              onPress={() => submit()}
            />
            {!register && (
              <Button
                disabled={busy}
                icon="user"
                label="Sign in as Emily · Demo"
                onPress={() => submit(true)}
              />
            )}
            <Button
              disabled={busy}
              icon={register ? "arrow-left" : "user-plus"}
              label={register ? "Back to sign in" : "Create account"}
              onPress={switchMode}
            />
            {!register && (
              <Button
                disabled={busy}
                icon="compass"
                label="Instant guest preview"
                onPress={() => onLogin({ id: 0, firstName: "Guest" })}
              />
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
