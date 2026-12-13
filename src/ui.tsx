import Feather from "@expo/vector-icons/Feather";
import {
  createContext,
  useContext,
  type ComponentProps,
  type ReactNode,
} from "react";
import {
  Pressable,
  Text,
  View,
  TextInput,
  type TextInputProps,
} from "react-native";

export const light = {
  bg: "#F5F4EE",
  card: "#FFFFFF",
  ink: "#122F30",
  muted: "#526767",
  accent: "#006C59",
  line: "#DDE5DE",
  soft: "#DDF3EA",
  error: "#AC372D",
};
export const dark = {
  bg: "#0D1D20",
  card: "#183034",
  ink: "#F5F7EB",
  muted: "#B4CAC6",
  accent: "#78E5C0",
  line: "#334A4C",
  soft: "#24483F",
  error: "#FF9989",
};
export const Palette = createContext(light);
export const useColors = () => useContext(Palette);
export const space = { xs: 4, s: 8, m: 16, l: 24, xl: 32 };
export const row = {
  flexDirection: "row",
  alignItems: "center",
  gap: space.s,
} as const;
export const fonts = {
  title: { fontSize: 32, fontWeight: "800", letterSpacing: -1 },
  heading: { fontSize: 19, fontWeight: "700" },
  body: { fontSize: 16, lineHeight: 23 },
  label: { fontSize: 12, fontWeight: "700", letterSpacing: 1.5 },
} as const;
export function T({
  children,
  kind = "body",
  color,
}: {
  children: ReactNode;
  kind?: keyof typeof fonts;
  color?: string;
}) {
  const c = useColors();
  return (
    <Text style={[fonts[kind], { color: color ?? c.ink }]}>{children}</Text>
  );
}
export type Icon = ComponentProps<typeof Feather>["name"];
export function Button({
  icon,
  label,
  onPress,
  primary = false,
  compact = false,
  disabled = false,
}: {
  icon: Icon;
  label: string;
  onPress: () => void;
  primary?: boolean;
  compact?: boolean;
  disabled?: boolean;
}) {
  const c = useColors(),
    color = primary ? c.bg : c.accent;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        row,
        {
          justifyContent: "center",
          borderRadius: 16,
          minHeight: 48,
          minWidth: 48,
          paddingHorizontal: compact ? 0 : space.m,
          backgroundColor: primary ? c.accent : c.soft,
          opacity: pressed || disabled ? 0.6 : 1,
        },
      ]}
    >
      <Feather name={icon} size={21} color={color} />
      {!compact && (
        <Text style={[fonts.body, { fontWeight: "700", color, flexShrink: 1 }]}>
          {label}
        </Text>
      )}
    </Pressable>
  );
}
export function Input({
  label,
  error,
  ...props
}: TextInputProps & { label: string; error?: string }) {
  const c = useColors();
  return (
    <View style={{ gap: space.xs }}>
      <T kind="label" color={c.muted}>
        {label}
      </T>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={c.muted}
        {...props}
        style={[
          fonts.body,
          {
            borderRadius: 14,
            minHeight: props.multiline ? 108 : 52,
            padding: space.m,
            borderWidth: 1,
            borderColor: error ? c.error : c.line,
            color: c.ink,
            backgroundColor: c.card,
          },
          props.style,
        ]}
      />
      {error && <T color={c.error}>{error}</T>}
    </View>
  );
}
