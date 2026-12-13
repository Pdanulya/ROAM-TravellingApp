import Constants from "expo-constants";
import { Platform } from "react-native";

export type Session = {
  id: number;
  firstName: string;
  accessToken: string;
  expires: number;
};

function endpoint() {
  if (process.env.EXPO_PUBLIC_ACCOUNT_URL)
    return process.env.EXPO_PUBLIC_ACCOUNT_URL;
  if (!__DEV__)
    throw new Error("Configure the account service URL for this build.");
  const host =
    Platform.OS === "web"
      ? "127.0.0.1"
      : Constants.expoConfig?.hostUri?.split(":")[0];
  return "http://" + (host || "localhost") + ":8787";
}
export async function request<T>(
  path: string,
  body: object = {},
  token?: string,
): Promise<T> {
  const controller = new AbortController();
  const demo = path === "/demo";
  const timer = setTimeout(() => controller.abort(), demo ? 6000 : 25000);
  try {
    const response = await fetch(
      demo ? "https://dummyjson.com/auth/login" : endpoint() + path,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: "Bearer " + token } : {}),
        },
        signal: controller.signal,
        body: JSON.stringify(body),
      },
    );
    const result = await response.json();
    if (!response.ok)
      throw new Error(
        result.error || "Sign-in failed. Check your credentials.",
      );
    return result;
  } catch (error) {
    if (demo && (controller.signal.aborted || error instanceof TypeError))
      throw new Error(
        "DummyJSON is slow or unavailable. Retry or choose the guest preview.",
      );
    if (controller.signal.aborted)
      throw new Error("The request timed out. Please retry.");
    if (error instanceof TypeError)
      throw new Error(
        "Cannot reach the account service. Check your connection.",
      );
    throw error;
  } finally {
    clearTimeout(timer);
  }
}
