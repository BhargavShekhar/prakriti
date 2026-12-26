import { useState } from "react";
import { Image, View } from "react-native";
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
type Entry = {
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

export function Observe({ done }: { done: () => void }) {
  const packs = useData<Pack[]>("packs");
  const [photo, setPhoto] = useState("");
  const [category, setCategory] = useState("OTHER");
  const [photoType, setType] = useState("WHOLE");
  const [pack, setPack] = useState("");
  const [nameGuess, setName] = useState("");
  const [spot, setSpot] = useState("");
  const [wonder, setWonder] = useState("");
  const [waterLevel, setWater] = useState("");
  const [elevation, setElevation] = useState("");
  const [extra, setExtra] = useState(false);
  const [fix, setFix] = useState<LocationFix | null>(null);
  const pick = useAction();
  const save = useAction();
  function choose(camera: boolean) {
    pick.run(async () => {
      if (camera && !(await Picker.requestCameraPermissionsAsync()).granted)
        throw new Error("Camera access is off. Try the gallery or enable it in Settings.");
      const options: Picker.ImagePickerOptions = { mediaTypes: ["images"], exif: false, quality: 1 };
      const result = await (camera
        ? Picker.launchCameraAsync(options)
        : Picker.launchImageLibraryAsync(options));
      if (result.canceled) return;
      setPhoto(await prepare(result.assets[0]));
      setFix(null);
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
  const slug = pack || packs.data[0].slug;
  function submit() {
    save.run(async () => {
      if (elevation && (!/^\d+$/.test(elevation) || Number(elevation) > 9000))
        throw new Error("Elevation should be between 0 and 9000 m.");
      const imageKey = await upload(photo);
      await api("observations", {
        packSlug: slug,
        photoType,
        category,
        imageKey,
        nameGuess,
        spot,
        wonder,
        waterLevel,
        elevationM: elevation ? Number(elevation) : null,
        ...fix,
      });
      done();
    });
  }
  return (
    <Page>
      <View style={{ gap: 4 }}>
        <Title>New discovery</Title>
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
          <Btn icon={Camera} title="Camera" disabled={pick.busy || save.busy} onPress={() => choose(true)} />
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
      <View style={s.group}>
        <T bold>Nature pack</T>
        <View style={s.wrap}>
          {packs.data.map((p) => (
            <Chip key={p.slug} title={p.name} active={slug === p.slug} onPress={() => setPack(p.slug)} />
          ))}
        </View>
      </View>
      <View style={s.group}>
        <T bold>What kind of find?</T>
        <View style={s.wrap}>
          {Object.entries(categories).map(([id, title]) => (
            <Chip key={id} active={category === id} title={title} onPress={() => setCategory(id)} />
          ))}
        </View>
      </View>
      <View style={s.group}>
        <T bold>Photo view</T>
        <View style={s.wrap}>
          {Object.entries(views).map(([id, title]) => (
            <Chip key={id} active={photoType === id} title={title} onPress={() => setType(id)} />
          ))}
        </View>
      </View>
      <Field
        label="Your best guess (optional)"
        placeholder="Maybe a kingfisher?"
        value={nameGuess}
        onChangeText={setName}
        maxLength={100}
      />
      <Field
        label="What did you notice or wonder?"
        placeholder="It was waiting on a branch…"
        multiline
        value={wonder}
        onChangeText={setWonder}
        maxLength={500}
      />
      <Tap onPress={() => setExtra(!extra)} style={{ paddingVertical: 8 }}>
        <T bold color={c.green}>
          {extra ? "Hide field notes" : "+ Add field notes"}
        </T>
      </Tap>
      {extra && (
        <>
          <Field
            label="Habitat"
            placeholder="Under a rock"
            value={spot}
            onChangeText={setSpot}
            maxLength={60}
          />
          <Field label="Water level" value={waterLevel} onChangeText={setWater} maxLength={60} />
          <Field
            label="Elevation (m)"
            value={elevation}
            onChangeText={setElevation}
            keyboardType="number-pad"
            maxLength={4}
          />
        </>
      )}
      <LocationPicker key={photo} value={fix} change={setFix} disabled={save.busy}>
        {(searching) => (
          <>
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
    </Page>
  );
}

export function Journal({ go, saved }: { go: Go; saved: boolean }) {
  const entries = useData<Entry[]>("observations");
  const [filter, setFilter] = useState("");
  return (
    <Page>
      <Title>My journal</Title>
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
                <Image
                  source={{ uri: e.imageUrl }}
                  style={{ width: "100%", height: 210, borderRadius: 17, backgroundColor: c.mint }}
                  resizeMode="contain"
                  accessibilityLabel={e.nameGuess || categories[e.category]}
                />
                <T bold size={21}>
                  {e.nameGuess || categories[e.category]}
                </T>
                <Hint>
                  {e.pack.name} · {views[e.photoType]} · {new Date(e.createdAt).toLocaleDateString()}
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
