import { usePassport } from "./explorer/passport";
import { useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { Sheet, Tool } from "./games/shared";
import { Image, View, Modal } from "react-native";
import * as Picker from "expo-image-picker";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import { Camera, CheckCircle2, Images, Send } from "lucide-react-native";
import { api, type Go, type LocationFix, type Pack, useData } from "./api";
import {
  Btn,
  Chip,
  ErrorText,
  Field,
  Hint,
  Loading,
  Motion,
  Page,
  T,
  Tap,
  Title,
  c,
  s,
  useAction,
} from "./ui";
import { LocationPicker } from "./LocationPicker";

export const categories = { PLANT: "Plant", BIRD: "Bird", ANIMAL: "Animal", FUNGI: "Fungi", OTHER: "Other" };
const views = { WHOLE: "Whole", CLOSE_UP: "Close-up", HABITAT: "Habitat" };
export type Entry = {
  id: string;
  imageUrl: string;
  photoType: keyof typeof views;
  category: keyof typeof categories;
  nameGuess: string | null;
  pack: Pack;
  spot: string | null;
  wonder: string | null;
  createdAt: string;
  elevationM: number | null;
  waterLevel: string | null;
};

const spots: Record<string, string[]> = {
  mountain: ["Forest", "Stream", "Meadow"],
  varanasi: ["Ghat steps", "River edge", "Garden"],
};
export function discoveryLabel(entry: Entry) {
  return entry.nameGuess?.trim()
    ? "My guess · " + entry.nameGuess.trim()
    : (categories[entry.category] || "Discovery") + " · Name unknown";
}

async function prepare(asset: Picker.ImagePickerAsset) {
  // Re-encode pixels rather than forwarding the original file with camera metadata.
  const context = ImageManipulator.manipulate(asset.uri);
  if (Math.max(asset.width, asset.height) > 1800)
    context.resize(asset.width > asset.height ? { width: 1800 } : { height: 1800 });
  const image = await context.renderAsync();
  try {
    return (await image.saveAsync({ format: SaveFormat.JPEG, compress: 0.82 })).uri;
  } finally {
    image.release();
    context.release();
  }
}

async function upload(uri: string) {
  const photo = await (await fetch(uri)).blob();
  if (!photo.size || photo.size > 5 * 1024 * 1024) throw new Error("Try a smaller photo under 5 MB.");
  const contentType = "image/jpeg";
  const { uploadUrl, key } = await api<{ uploadUrl: string; key: string }>("observations/upload-url", {
    contentType,
    size: photo.size,
  });
  const response = await fetch(uploadUrl, {
    method: "PUT",
    body: photo,
    headers: { "Content-Type": contentType },
    credentials: "omit",
  });
  if (!response.ok) throw new Error("Upload failed. Please try again.");
  return key;
}

const blank = {
  photo: "",
  category: "",
  photoType: "WHOLE",
  pack: "",
  nameGuess: "",
  spot: "",
  wonder: "",
  waterLevel: "",
  manualElevation: null as string | null,
  extra: false,
  fix: null as LocationFix | null,
  step: 0,
};

export function useDiscovery() {
  const [draft, setDraft] = useState(blank);
  const save = useAction();
  function update(value: Partial<typeof blank>) {
    setDraft((old) => ({ ...old, ...value }));
  }
  function reset() {
    setDraft(blank);
    save.clear();
  }
  return { draft, save, update, reset };
}

export function Observe({
  done,
  discovery,
}: {
  done: () => void;
  discovery: ReturnType<typeof useDiscovery>;
}) {
  const packs = useData<Pack[]>("packs");
  const { award } = usePassport();
  const { draft, save, update, reset } = discovery;
  const {
    photo,
    category,
    photoType,
    pack,
    nameGuess,
    spot,
    wonder,
    waterLevel,
    manualElevation,
    extra,
    fix,
  } = draft;
  const [replacement, replace] = useState("");
  const altitude = fix?.altitude;
  const automatic =
    pack === "mountain" &&
    manualElevation === null &&
    altitude != null &&
    Number.isFinite(altitude) &&
    altitude <= 9000;
  const elevation = manualElevation ?? (automatic ? String(Math.max(0, Math.round(altitude))) : "");
  const [discard, confirmDiscard] = useState(false);
  const pick = useAction();
  function choose(camera: boolean) {
    pick.run(async () => {
      if (camera && !(await Picker.requestCameraPermissionsAsync()).granted)
        throw new Error("Camera access is off. Try the gallery or enable it in Settings.");
      const options: Picker.ImagePickerOptions = { mediaTypes: ["images"], exif: false, quality: 1 };
      const result = await (camera
        ? Picker.launchCameraAsync(options)
        : Picker.launchImageLibraryAsync(options));
      if (result.canceled) return;
      const uri = await prepare(result.assets[0]);
      if (
        photo &&
        (pack ||
          category ||
          nameGuess ||
          wonder ||
          spot ||
          waterLevel ||
          manualElevation ||
          photoType !== "WHOLE")
      )
        replace(uri);
      else update({ photo: uri, fix: null });
    });
  }
  if (!packs.data) return <Loading {...packs} />;
  if (!packs.data.length)
    return (
      <Page>
        <Title>No packs yet</Title>
        <T>Ask your teacher to publish a pack first.</T>
        <Btn title="Refresh" onPress={packs.retry} />
      </Page>
    );
  const ready = !!category && packs.data.some((p) => p.slug === pack);
  const step = draft.step === 2 && !ready ? 1 : draft.step;
  function submit() {
    save.run(async () => {
      if (elevation && (!/^\d+$/.test(elevation) || Number(elevation) > 9000))
        throw new Error("Elevation should be between 0 and 9000 m.");
      const imageKey = await upload(photo);
      await api("observations", {
        packSlug: pack,
        photoType,
        category,
        imageKey,
        nameGuess,
        spot,
        wonder,
        waterLevel,
        elevationM: elevation ? Number(elevation) : null,
        ...(fix ? { lat: fix.lat, lng: fix.lng, accuracy: fix.accuracy } : {}),
      });
      award(["lens"]);
      reset();
      done();
    });
  }
  return (
    <Page key={step}>
      {!!replacement && (
        <Sheet title="Change your photo?" close={() => replace("")}>
          <T>
            Changing the photo removes its location and automatic elevation. Keep the other details or start
            fresh.
          </T>
          <Btn
            title="Keep details"
            onPress={() => {
              update({ photo: replacement, fix: null });
              replace("");
            }}
          />
          <Btn
            title="Start fresh"
            tone="mint"
            onPress={() => {
              update({ ...blank, photo: replacement });
              replace("");
            }}
          />
          <Tool title="Cancel" onPress={() => replace("")} />
        </Sheet>
      )}
      <View style={s.row}>
        <View style={s.grow}>
          <Title>New discovery</Title>
        </View>
        {!!photo && !save.busy && (
          <Tap style={[s.center, { minHeight: 44 }]} onPress={() => confirmDiscard(!discard)}>
            <T color={c.red}>Discard</T>
          </Tap>
        )}
      </View>
      {discard && !save.busy && (
        <View style={s.card}>
          <T bold>Discard your photo and notes?</T>
          <Btn title="Keep working" onPress={() => confirmDiscard(false)} />
          <Btn
            tone="white"
            title="Discard discovery"
            onPress={() => {
              reset();
              confirmDiscard(false);
            }}
          />
        </View>
      )}
      <View style={s.row}>
        {["Photo", "Identify", "Share"].map((label, i) => (
          <View key={label} style={[s.grow, { gap: 6 }]}>
            <T size={14} bold color={i <= step ? c.green : c.muted}>
              {i + 1}. {label}
            </T>
            <View style={{ backgroundColor: i <= step ? c.green : c.line, height: 7, borderRadius: 5 }} />
          </View>
        ))}
      </View>
      {step === 0 && (
        <>
          <View style={{ gap: 4 }}>
            <Hint>Photograph nature only. Leave faces, homes and name tags out of the picture.</Hint>
          </View>
          {photo ? (
            <Image
              source={{ uri: photo }}
              style={{ height: 240, width: "100%", borderRadius: 24, backgroundColor: c.mint }}
              resizeMode="contain"
            />
          ) : (
            <View
              style={[
                s.center,
                {
                  backgroundColor: c.mint,
                  height: 165,
                  gap: 12,
                  borderRadius: 26,
                  borderWidth: 2,
                  borderStyle: "dashed",
                  borderColor: "#87BF98",
                },
              ]}
            >
              <Camera color={c.green} size={44} />
              <T bold>What did you spot?</T>
            </View>
          )}
          <View style={s.row}>
            <View style={s.grow}>
              <Btn
                icon={Camera}
                title="Camera"
                disabled={pick.busy || save.busy}
                onPress={() => choose(true)}
              />
            </View>
            <View style={s.grow}>
              <Btn
                icon={Images}
                tone="gold"
                title="Gallery"
                disabled={pick.busy || save.busy}
                onPress={() => choose(false)}
              />
            </View>
          </View>
          {pick.busy && <Hint>Opening photo…</Hint>}
          <ErrorText message={pick.error} />
          <Btn title="Next" disabled={!photo || pick.busy} onPress={() => update({ step: 1 })} />
        </>
      )}
      {step > 0 && (
        <View style={s.row}>
          <Image
            source={{ uri: photo }}
            style={{ width: 76, height: 76, borderRadius: 15, backgroundColor: c.mint }}
            resizeMode="contain"
            accessibilityLabel="Your discovery"
          />
          <View style={s.grow}>
            <T bold size={19}>
              {step === 1
                ? "Tell us about your find"
                : nameGuess || categories[category as keyof typeof categories]}
            </T>
            {step === 2 && (
              <Hint>
                {packs.data.find((p) => p.slug === pack)?.name} ·{" "}
                {categories[category as keyof typeof categories]} · {views[photoType as keyof typeof views]}
              </Hint>
            )}
            <Tap
              disabled={save.busy}
              style={{ minHeight: 44, justifyContent: "center" }}
              onPress={() => update({ step: step - 1 })}
            >
              <T bold color={c.green}>
                {step === 1 ? "Change photo" : "Edit details"}
              </T>
            </Tap>
          </View>
        </View>
      )}
      {step === 1 && (
        <>
          <View style={s.group}>
            <T bold>Nature pack</T>
            <View style={s.wrap}>
              {packs.data.map((p) => (
                <Chip
                  key={p.slug}
                  title={p.name}
                  active={pack === p.slug}
                  onPress={() => {
                    if (pack !== p.slug)
                      update({ pack: p.slug, spot: "", manualElevation: null, waterLevel: "" });
                  }}
                />
              ))}
            </View>
          </View>
          <View style={s.group}>
            <T bold>What kind of find?</T>
            <View style={s.wrap}>
              {Object.entries(categories).map(([id, title]) => (
                <Chip
                  key={id}
                  active={category === id}
                  title={title}
                  onPress={() => update({ category: id })}
                />
              ))}
            </View>
          </View>
          <View style={s.group}>
            <T bold>Photo view</T>
            <View style={s.wrap}>
              {Object.entries(views).map(([id, title]) => (
                <Chip
                  key={id}
                  active={photoType === id}
                  title={title}
                  onPress={() => update({ photoType: id })}
                />
              ))}
            </View>
          </View>
          <Field
            label="Your best guess (optional)"
            placeholder="Maybe a kingfisher?"
            value={nameGuess}
            onChangeText={(nameGuess) => update({ nameGuess })}
            maxLength={100}
          />
          {!ready && <Hint>Choose a nature pack and a kind of find to continue.</Hint>}
          <Btn title="Next" disabled={!ready} onPress={() => update({ step: 2 })} />
        </>
      )}
      {step === 2 && (
        <>
          <Field
            label="What did you notice or wonder? (optional)"
            placeholder="It was waiting on a branch…"
            multiline
            value={wonder}
            onChangeText={(wonder) => update({ wonder })}
            maxLength={500}
          />
          <Tap onPress={() => update({ extra: !extra })} style={{ paddingVertical: 8 }}>
            <T bold color={c.green}>
              {extra ? "Hide field notes" : "+ Add field notes"}
            </T>
          </Tap>
          {extra && (
            <>
              {spots[pack] && (
                <View style={s.wrap}>
                  {spots[pack].map((name) => (
                    <Chip
                      key={name}
                      active={spot === name}
                      title={name}
                      onPress={() => update({ spot: spot === name ? "" : name })}
                    />
                  ))}
                </View>
              )}
              <Field
                label="Habitat"
                placeholder="Under a rock"
                value={spot}
                onChangeText={(spot) => update({ spot })}
                maxLength={60}
              />
              <Field
                label="Water level"
                value={waterLevel}
                onChangeText={(waterLevel) => update({ waterLevel })}
                maxLength={60}
              />
              <Field
                label="Elevation (m)"
                value={elevation}
                onChangeText={(manualElevation) => update({ manualElevation })}
                keyboardType="number-pad"
                maxLength={4}
              />
            </>
          )}
          <LocationPicker key={photo} value={fix} change={(fix) => update({ fix })} disabled={save.busy}>
            {(searching) => (
              <>
                {automatic && (
                  <Hint>
                    Automatic elevation · {elevation} m. Remove the location to clear it or edit it in field
                    notes.
                  </Hint>
                )}
                <Hint>
                  {photo
                    ? "Your photo and notes go to the research team and your journal."
                    : "Add a photo to send your discovery."}
                </Hint>
                <ErrorText message={save.error} />
                <Btn
                  title={save.busy ? "Sending…" : "Send discovery"}
                  icon={Send}
                  disabled={!photo || pick.busy || searching}
                  busy={save.busy}
                  onPress={submit}
                />
              </>
            )}
          </LocationPicker>
        </>
      )}
    </Page>
  );
}

export function Journal({ go, saved, entry }: { entry: string; go: Go; saved: boolean }) {
  const entries = useData<Entry[]>("observations");
  const [filter, setFilter] = useState("");
  const [photo, view] = useState(entry);
  const selected = entries.data?.find((e) => e.id === photo);
  return (
    <Page>
      <View style={[s.row, { flexWrap: "wrap" }]}>
        <View style={{ flexGrow: 1, flexBasis: 145 }}>
          <Title>My journal</Title>
        </View>
        {!!entries.data?.length && <Tool title="Add photo" icon={Camera} onPress={() => go("Observe")} />}
      </View>
      {selected && (
        <Modal visible onRequestClose={() => view("")} presentationStyle="fullScreen">
          <SafeAreaView style={[s.grow, { backgroundColor: c.forest, padding: 14, gap: 12 }]}>
            <Tool title="Close photo" dark onPress={() => view("")} />
            <Image
              source={{ uri: selected.imageUrl }}
              resizeMode="contain"
              style={s.grow}
              accessibilityLabel={discoveryLabel(selected)}
            />
            <T color={c.cream} bold>
              {discoveryLabel(selected)}
            </T>
            <T color={c.cream}>
              {selected.pack.name} · {categories[selected.category]}
            </T>
            {selected.wonder && <T color={c.cream}>{selected.wonder}</T>}
          </SafeAreaView>
        </Modal>
      )}
      {saved && (
        <Motion style={[s.row, s.card, { backgroundColor: c.mint }]}>
          <CheckCircle2 color={c.green} />
          <T bold>Discovery sent!</T>
        </Motion>
      )}
      {!entries.data ? (
        <Loading {...entries} />
      ) : entries.data.length === 0 ? (
        <View style={s.card}>
          <T bold size={20}>
            Your first page awaits
          </T>
          <Hint>Add a photo of something interesting on your next walk.</Hint>
          <Btn title="Add a discovery" icon={Camera} onPress={() => go("Observe")} />
        </View>
      ) : (
        <>
          <View style={s.wrap}>
            <Chip active={!filter} title="All finds" onPress={() => setFilter("")} />
            {[...new Set(entries.data.map((e) => e.category))].map((k) => (
              <Chip key={k} title={categories[k]} active={filter === k} onPress={() => setFilter(k)} />
            ))}
          </View>
          {entries.data
            .filter((e) => !filter || e.category === filter)
            .map((e) => (
              <View key={e.id} style={s.card}>
                <Tap label={"View full photo. " + discoveryLabel(e)} onPress={() => view(e.id)}>
                  <Image
                    source={{ uri: e.imageUrl }}
                    style={{ width: "100%", height: 210, borderRadius: 17, backgroundColor: c.mint }}
                    resizeMode="contain"
                    accessibilityLabel={e.nameGuess || categories[e.category]}
                  />
                </Tap>
                <T bold size={21}>
                  {discoveryLabel(e)}
                </T>
                <Hint>
                  {e.pack.name} · {categories[e.category]} · {views[e.photoType]} ·{" "}
                  {new Date(e.createdAt).toLocaleDateString()}
                </Hint>
                {e.wonder && <T>{e.wonder}</T>}
                <Hint>
                  {[e.spot, e.elevationM != null && e.elevationM + " m", e.waterLevel]
                    .filter(Boolean)
                    .join(" · ")}
                </Hint>
              </View>
            ))}
          {entries.data.length === 50 && <Hint>Showing your 50 most recent finds.</Hint>}
        </>
      )}
    </Page>
  );
}
