export function write(key: string, value: string) {
  localStorage.setItem("roam/" + key, value);
}
export function remove(key: string) {
  localStorage.removeItem("roam/" + key);
}
export function nightMode() {
  return localStorage.getItem("roam/night") === "true";
}
export function records(prefix: string) {
  return Object.keys(localStorage)
    .filter((key) => key.startsWith("roam/" + prefix))
    .map((key) => ({ value: localStorage.getItem(key)! }));
}
