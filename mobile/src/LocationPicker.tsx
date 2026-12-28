import { useEffect, useRef, useState, type ReactNode } from "react";
import { AppState, View } from "react-native";
import * as Location from "expo-location";
import { LocateFixed, MapPin } from "lucide-react-native";
import type { LocationFix } from "./api";
import { Btn, Hint, T, c, s } from "./ui";

export function LocationPicker({
  value,
  change,
  children,
  disabled,
}: {
  value: LocationFix | null;
  change: (value: LocationFix | null) => void;
  children: (searching: boolean) => ReactNode;
  disabled: boolean;
}) {
  const [search, setSearch] = useState(false);
  const [message, setMessage] = useState("");
  const run = useRef(0);
  const stop = useRef<() => void>(() => {});
  function cancel() {
    run.current++;
    stop.current();
    setSearch(false);
  }
  useEffect(() => {
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "background") cancel();
    });
    return () => {
      sub.remove();
      run.current++;
      stop.current();
    };
  }, []);
  async function locate() {
    const current = ++run.current;
    setSearch(true);
    setMessage("");
    change(null);
    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (current !== run.current) return;
      if (!permission.granted) {
        setMessage("Location is off. You can continue without it or allow it in Settings.");
        cancel();
        return;
      }
      let best: LocationFix | null = null;
      let subscription: Location.LocationSubscription | undefined;
      function finish() {
        if (current !== run.current) return;
        cancel();
        if (best && best.accuracy <= 100) {
          change(best);
          setMessage(best.accuracy > 25 ? "Try again outside for a closer fix." : "");
        } else setMessage("Couldn’t get a close enough reading. Try outside or skip this step.");
      }
      const timer = setTimeout(finish, 15000);
      stop.current = () => {
        clearTimeout(timer);
        subscription?.remove();
        stop.current = () => {};
      };
      subscription = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.Highest,
          distanceInterval: 0,
          timeInterval: 1000,
        },
        ({ coords, timestamp }) => {
          if (
            current !== run.current ||
            Date.now() - timestamp > 15000 ||
            coords.accuracy == null ||
            ![coords.latitude, coords.longitude, coords.accuracy].every(Number.isFinite) ||
            Math.abs(coords.latitude) > 90 ||
            Math.abs(coords.longitude) > 180 ||
            coords.accuracy < 0
          )
            return;
          if (!best || coords.accuracy < best.accuracy) {
            best = {
              altitude: coords.altitude,
              lat: coords.latitude,
              lng: coords.longitude,
              accuracy: Math.ceil(coords.accuracy),
            };
            setMessage("Best reading so far ±" + best.accuracy + " m");
          }
          if (best.accuracy <= 15) finish();
        },
        finish,
      );
      if (current !== run.current) subscription.remove();
    } catch {
      if (current === run.current) {
        cancel();
        setMessage("Location unavailable. You can continue without it.");
      }
    }
  }
  return (
    <>
      <View style={[s.card, { backgroundColor: c.mint }]}>
        <View style={s.row}>
          <MapPin color={c.green} size={20} />
          <T bold>{value ? "Location added · ±" + value.accuracy + " m" : "Location (optional)"}</T>
        </View>
        <Hint>
          Only add this if you’re at the spot and have permission. Researchers get your precise spot when you
          submit. The shared map shows a wider area.
        </Hint>
        {!!message && <Hint>{message}</Hint>}
        <Btn
          disabled={disabled}
          tone="white"
          icon={LocateFixed}
          title={search ? "Finding GPS… Cancel" : value ? "Try again" : "Add current spot"}
          onPress={
            search
              ? () => {
                  cancel();
                  setMessage("");
                }
              : locate
          }
        />
        {value && (
          <Btn
            disabled={disabled}
            title="Remove location"
            tone="mint"
            onPress={() => {
              change(null);
              setMessage("");
            }}
          />
        )}
      </View>
      {children(search)}
    </>
  );
}
