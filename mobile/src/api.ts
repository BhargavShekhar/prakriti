import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";
import { useEffect, useState } from "react";

export type Student = { id: string; name: string; username?: string; school?: string; grade?: string };
export type Pack = { name: string; slug: string; description: string | null };
export type Screen = "Ganga" | "Home" | "Quizzes" | "Observe" | "Journal" | "Map" | "Account" | "Check-in" | "Ranks";
export type Go = (screen: Screen) => void;
export type LocationFix = { lat: number; lng: number; accuracy: number };
export type Cell = { lat: number; lng: number; count: number; byCategory?: Record<string, number> };
export type Question = { id: string; text: string; options: { id: string; text: string }[] };
export type CheckIn = { status: "DONE" | "PENDING"; questions: Question[] };
const base = (process.env.EXPO_PUBLIC_API_URL || "http://localhost:8080").replace(/\/$/, "");
const native = Platform.OS !== "web";
const key = "prakriti.session";
let expired: (() => void) | undefined;
export function onExpiry(callback?: () => void) {
  expired = callback;
}

async function send(path: string, body?: unknown, login = false) {
  const token = native && !login ? await SecureStore.getItemAsync(key) : null;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);
  try {
    const response = await fetch(base + "/api/" + path, {
      method: body ? "POST" : "GET",
      credentials: native ? "omit" : "include",
      headers: {
        ...(body ? { "Content-Type": "application/json" } : {}),
        ...(native ? { Origin: base } : {}),
        ...(token ? { Authorization: "Bearer " + token } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
    const json = await response.json();
    if (!response.ok) {
      if (
        response.status === 401 &&
        !login &&
        token === (native ? await SecureStore.getItemAsync(key) : null)
      )
        expired?.();
      throw new Error(json?.message || "Please try again.");
    }
    if (native && login) {
      const signed = response.headers.get("set-auth-token");
      if (!signed) throw new Error("Could not save your session. Please sign in again.");
      await SecureStore.setItemAsync(key, signed, {
        keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
      });
    }
    return json;
  } catch (e) {
    if (e instanceof TypeError || e instanceof SyntaxError || controller.signal.aborted)
      throw new Error("Couldn’t reach Prakriti. Check your connection and try again.");
    throw e;
  } finally {
    clearTimeout(timeout);
  }
}

export async function api<T>(path: string, body?: unknown): Promise<T> {
  return (await send(path, body)).data;
}
export async function session(): Promise<Student | null> {
  if (native && !(await SecureStore.getItemAsync(key))) return null;
  return (await send("auth/get-session"))?.user ?? null;
}
export async function login(
  username: string,
  password: string,
  details?: { name: string; school: string; grade: string },
) {
  if (details) await send("students/register", { ...details, username, password }, true);
  else if (username.includes("@")) await send("auth/sign-in/email", { email: username, password }, true);
  else await send("auth/sign-in/username", { username, password }, true);
  const user = await session();
  if (!user) throw new Error("Please sign in again.");
  return user;
}
export async function logout() {
  try {
    await send("auth/sign-out", {});
  } catch (e) {
    if (!native) throw e;
  } finally {
    if (native) await SecureStore.deleteItemAsync(key);
  }
}

export function useData<T>(path: string | null) {
  const [version, setVersion] = useState(0);
  const [state, set] = useState<{ path: string | null; data?: T; error?: string }>({ path: null });
  useEffect(() => {
    let live = true;
    set({ path });
    if (path)
      api<T>(path).then(
        (data) => live && set({ path, data }),
        (e) => live && set({ path, error: e.message }),
      );
    return () => {
      live = false;
    };
  }, [path, version]);
  return { ...(state.path === path ? state : {}), retry: () => setVersion((n) => n + 1) };
}
