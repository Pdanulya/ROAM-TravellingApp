// The browser preview keeps credentials in memory only.
let session: string | null = null;
export async function getItemAsync(key: string) {
  return session;
}
export async function setItemAsync(key: string, value: string) {
  session = value;
}
export async function deleteItemAsync(key: string) {
  session = null;
}
