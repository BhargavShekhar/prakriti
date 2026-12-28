import test from "node:test";
import assert from "node:assert/strict";
import { getPreciseLocation, observationElevation } from "../src/lib/geo.ts";

test("removing a location removes only the GPS suggestion, including after a photo change", () => {
  const fix = { lat: 10, lng: 20, accuracy: 25, altitude: 1542.3 };
  assert.equal(observationElevation("mountain", null, fix), "1542");
  assert.equal(observationElevation("mountain", null, null), "");
  assert.equal(observationElevation("mountain", "1040", fix), "1040");
  assert.equal(observationElevation("mountain", "1040", null), "1040");
  assert.equal(observationElevation("mountain", "", fix), "");
  assert.equal(observationElevation("mountain", "0", null), "0");
  assert.equal(observationElevation("varanasi", null, fix), "");
  assert.equal(observationElevation("mountain", null, { ...fix, altitude: null }), "");
});

test("a blocked watch or revoked permission does not return an earlier fix", async (t) => {
  const previous = Object.getOwnPropertyDescriptor(globalThis, "navigator");
  t.after(() => {
    if (previous) Object.defineProperty(globalThis, "navigator", previous);
    else delete globalThis.navigator;
  });
  const geolocation = {
    watchPosition() { throw new Error("Blocked"); },
  };
  Object.defineProperty(globalThis, "navigator", { configurable: true, value: { geolocation } });
  assert.equal(await getPreciseLocation(100), null);
  let stopped;
  geolocation.clearWatch = id => { stopped = id; };
  geolocation.watchPosition = (success, failure) => {
    queueMicrotask(() => {
      success({ coords: { latitude: 10, longitude: 20, accuracy: 60, altitude: 100 } });
      failure({ code: 1 });
    });
    return 7;
  };
  assert.equal(await getPreciseLocation(100), null);
  assert.equal(stopped, 7);
});
