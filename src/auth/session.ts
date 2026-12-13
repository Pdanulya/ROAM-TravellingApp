import * as SecureStore from "./vault";
import type { Fields } from "./validation";
import { request, type Session } from "./accounts";

export type User = Pick<Session, "id" | "firstName">;
const key = "roam.session";
export async function signOut() {
  const value = await SecureStore.getItemAsync(key);
  await SecureStore.deleteItemAsync(key);
  if (value) {
    const account: Session = JSON.parse(value);
    if (account.id < 0)
      void request("/logout", {}, account.accessToken).catch(() => undefined);
  }
}
export async function restore(): Promise<User | null> {
  const value = await SecureStore.getItemAsync(key);
  if (!value) return null;
  const { id, firstName, expires, accessToken }: Session = JSON.parse(value);
  if (Date.now() >= expires) {
    await signOut();
    return null;
  }
  if (id < 0) {
    try {
      return await request<User>("/session", {}, accessToken);
    } catch (error) {
      if (error instanceof Error && error.message === "Session expired.")
        await SecureStore.deleteItemAsync(key);
      return null;
    }
  }
  return { id, firstName };
}
async function remember(session: Session): Promise<User> {
  const { id, firstName, accessToken, expires } = session;
  if (!id || !firstName || !accessToken || !expires)
    throw new Error("Invalid session.");
  await SecureStore.setItemAsync(
    key,
    JSON.stringify({ id, firstName, accessToken, expires }),
  );
  return { id, firstName };
}
export function registerAccount(fields: Fields) {
  return request<{ created: boolean }>("/register", fields);
}
export async function login(fields: Fields) {
  const username = fields.username.trim(),
    password = fields.password;
  if (username.toLowerCase() === "emilys") {
    const demo = await request<Session>("/demo", {
      username: "emilys",
      password,
      expiresInMins: 1440,
    });
    return remember({ ...demo, expires: Date.now() + 86400000 });
  }
  return remember(await request<Session>("/login", { username, password }));
}
