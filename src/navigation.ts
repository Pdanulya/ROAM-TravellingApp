import { createContext, useContext } from "react";
import type { User } from "./auth/session";
export type StackRoutes = { Explore: undefined; Details: { id: string } };
export type TabRoutes = { Home: undefined; Favourites: undefined };
export const Account = createContext<null | {
  user: User;
  toggleMode: () => void;
  logout: () => void;
}>(null);
export function useAccount() {
  const account = useContext(Account);
  if (!account) throw new Error("Sign in required");
  return account;
}
