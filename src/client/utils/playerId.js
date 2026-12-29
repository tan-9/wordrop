const STORAGE_KEY = "playerId";

export function getBrowserPlayerID() {
  const id = window.localStorage.getItem(STORAGE_KEY);

  if (id) {
    return id;
  }

  const newId = window.crypto.randomUUID();
  window.localStorage.setItem(STORAGE_KEY, newId);

  return newId;
}
