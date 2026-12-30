# Prakriti

The Expo app in `mobile/` and the web app in `frontend/` use the same Express API, PostgreSQL database and private S3 bucket. The web app includes the **Manage** tab at `/admin`. Use Node 22.19 or a compatible newer release, pnpm for the original two packages, and npm for the standalone Expo package.

## API and database

In `backend/`, install the dependencies and fill in `.env` using `.env.example`. Keep existing credentials and the current Better Auth secret when upgrading. Set a random secret of at least 32 characters for a new installation.

- Set `DATABASE_URL` to the intended PostgreSQL database. Apply the migration before running the updated API. Existing accounts keep their original sign-in method, with student profile fields initially empty and researcher access off.
- Set `BETTER_AUTH_URL` to the API origin the phone will use, e.g. `http://192.168.1.100:8080` on a private development network. Set `FRONTEND_URL` to the web origin, e.g. `http://localhost:5173`. Use HTTPS for real data. The mobile API URL and Better Auth origin must match.
- Configure the existing private S3 bucket with GetObject and PutObject access for the backend under `observations/`. For browser uploads allow PUT with the Content-Type header from your web origin. Keep all cloud secrets on the backend.
- Keep the Google credentials for web Google sign-in. Username accounts require no email provider.

```sh
cd backend
pnpm install --frozen-lockfile
pnpm db:generate
pnpm db:deploy
# Optional on a fresh development database, for sample packs and check-in questions
pnpm db:seed
pnpm dev
```

## Web and researcher access

<img src="frontend/preview/signin.webp" width="420" alt="Prakriti sign-in"> <img src="frontend/preview/home.webp" width="420" alt="Explorer home with sample packs">

On both apps, **Observe** guides students through **Photo → Identify → Share**. Leaving an unfinished discovery keeps the draft in memory for the signed-in student. Choose **Continue discovery** on Home to resume. Reloading the browser, closing the app or signing out can clear the draft. Students can check a quiz answer once and pause between questions.

Configure `frontend/.env` with `VITE_API_URL` pointing to the API origin. Google sign-in returns to the web origin where it started. That origin must match the backend's `FRONTEND_URL`. For production check the API rewrite in `frontend/vercel.json`.

```sh
cd frontend
pnpm install --frozen-lockfile
pnpm dev
```

Register a researcher using the web email or Google flow. Verify the account owner independently, then grant only that account access using its actual database ID. An operator with database access can run the following statement in PostgreSQL after replacing the placeholder.

```sql
UPDATE "user" SET "isAdmin" = true WHERE id = '<verified researcher user id>' RETURNING id;
```

Open **Manage** in the top navigation (bottom bar on smaller screens) or visit [the local admin panel](http://localhost:5173/admin). If access is denied, check the signed-in account shown there. For Google, sign out and select the exact email linked to the admin account. Accounts with matching display names can have different permissions. After a role change, use **Check access again** or refresh the page. The Expo student app does not include the research panel. To revoke access, set the same field to false. The server checks the role on each admin request. All researchers have access across packs and schools.

- **Create quiz** publishes a new pack to everyone in one operation. Add 1–25 questions with 2–6 distinct choices, one correct choice, a score and an optional explanation. The existing one-attempt-per-pack rule still applies.
- Under **Create quiz → Published packs**, choose **Unpublish** and confirm to remove a pack from student lists and block new starts. Existing attempts, answers, scores and observations are retained. Expand **Unpublished** and choose **Republish** to restore the same pack.
- **Students** shows profile information, activity counts and quiz scores. **Observations** shows photos, field notes and review controls. Open **View research location** for a submitted spot and its reported accuracy. Marking a sighting rare hides it from subsequent shared map responses. Unreviewed sightings with locations can appear on the shared map.

## Explore & Play

Choose **Explore & Play** on the web dashboard to open the game chooser. Select **Echoes of the Mountains** for the nature walk or **Save the Ganga** for the river campaign.

### Echoes of the Mountains

<img src="frontend/preview/nature-walk.webp" width="720" alt="Asha spotting a magpie beside a meadow stream during a Prakriti nature walk">

Open `/echoes` to help Asha repair the festival lantern. Walk with WASD, arrow keys or a tap on clear ground. The compass points to the current task. Use **E** or tap a nearby pin to interact. Press **J** for the map, clues, companions and friendships. **Skip**, Escape or clicking outside a conversation leaves it without selecting a reply.

Start with Tara. Your words change which plant to sketch, how you earn Biren’s trust and which animal you track first. Check Professor Ira’s board by the middle bridge for clues, community observation totals and your own journal photos. The festival opens an eastern trail. Finish Ira’s investigation to explore all 12 sightings freely.

Choose **Restart** on the title screen or the walking toolbar. Replay a guide’s decision to change your route while keeping field notes, or choose **From the beginning** to clear this walk and its field guide. Your Prakriti journal and sound preference stay intact.

The nature walk needs WebGL 2. Each signed-in student has a field guide saved in this browser. Clearing site data removes it.

See the [design and review notes](docs/echoes-of-the-mountains/GDD.md) for the current walk. Run `node --experimental-strip-types --test tests/*.test.mjs` from `frontend` with Node 22.19 to check the game rules.

### Save the Ganga

<img src="frontend/preview/save-the-ganga.webp" width="520" alt="Save the Ganga boat exploration in the web app"> <img src="mobile/preview/save-the-ganga.png" width="169" alt="Expo web preview of the in-game tool selector">

Open **Home → Explore & Play → Save the Ganga** on the web or **Home → Save the Ganga** on mobile. The web route is `/save-the-ganga`. No published pack is required. Tap the water, focus the river and use WASD or the arrow keys, or use **Set course** to steer to any of eight stops. Choose **How to play** on the map for a quick introduction. Sail over litter to collect it. The counter shows how many pieces are currently afloat. Passing visitors can drop litter in cleared stretches while you explore, even after all eight stops are restored. This never undoes a project or lowers the campaign score. Sound starts on interaction and the speaker button toggles it.

Each stop has three tasks. Choose **Hint** for help with the current task. Hints pause timed cleanups and buoy signals. The toolbar at the top of the scene highlights the selected tool in yellow. Use **Gloves** for loose litter and **Cutters** for green nets. Other tasks include sorting materials, repeating signals, freeing turtles, navigating around nets, tracing leaks and repairing filters. Timed cleanups offer an untimed option. Return to the boat at any time. Completed tasks, ordinary pickups, sorted items and project choices are saved. Incomplete puzzles and timed rounds restart on return. The boat launches at Sunrise Ghat when you reopen the game.

After each stop, choose a water or habitat project. Water projects extend the timer and reduce cleanup loads. Habitat projects help wildlife return. Unlocked fish, turtles and dolphins swim around the main river. Four projects of each kind earn 100% river health. These simulated outcomes do not affect quiz scores.

Run the API migration and client generation steps above before using the game. The authenticated `/api/ganga` endpoint saves project choices and collected items for each account. Wait for **Saved** before leaving or switching devices. If a save fails, reconnect and choose **Retry** before leaving. A newer save on another device takes priority. After the last mission, **Play again → Replace save** starts over.

The game lives in `frontend/src/features/ganga/`. Keep the frontend source and public fonts alongside `mobile/` for Expo builds. Metro bundles the game and its artwork locally on startup. Restart Metro after editing the game. Run `node --experimental-strip-types --test tests/ganga.test.mjs` from `frontend/` to exercise all project paths.

## Expo for students

<img src="mobile/preview/home.png" width="240" alt="Explorer home"> <img src="mobile/preview/identify.png" width="240" alt="Identifying a discovery with a sample photo"> <img src="mobile/preview/result.png" width="240" alt="Quiz results">

Create `mobile/.env` from `mobile/.env.example`. Set `EXPO_PUBLIC_API_URL` to the reachable API origin without `/api`. On a phone, localhost points to the phone. Use your computer's LAN IP for local development and check the API's `/health` endpoint from the phone. Use an HTTPS API for a standalone build. Review the default app identifier `org.prakriti.explorer` before distribution.

```sh
cd mobile
npm ci
npm start
```

Open the project with an Expo client compatible with SDK 58, or build a development client with `npx expo run:android` or `npx expo run:ios`. Native sessions use signed bearer tokens stored in SecureStore. The browser uses cookies.

Run `npm run web` for the Expo browser preview. In development the API accepts both `http://localhost:8081` and the existing `FRONTEND_URL`. If Expo uses a different origin, set `EXPO_WEB_URL` in `backend/.env` to that origin and restart the API. Production only allows explicitly configured browser origins. For browser uploads include the preview origin in the S3 bucket's CORS configuration too.

### Discovery map and Android APK

The map needs no Google Cloud account, billing setup or map key. Expo Go and standalone builds run the same React Leaflet component as Expo web inside `react-native-webview`. At startup, Metro uses esbuild to package the map code and styles locally. Restart Metro after changing the embedded map or its styles. The app loads tiles over HTTPS. Only the existing rounded observation and quiz areas are passed to the map. Expo Location handles optional GPS readings outside the WebView.

The map displays © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors. Follow the [tile usage policy](https://operations.osmfoundation.org/policies/tiles/). Keep the credit visible, preserve HTTP caching, and avoid prefetching or bulk downloads. The native WebView identifies Prakriti in its user agent and omits the referrer. Browser requests send their origin. Public tiles are a best-effort service. For heavy usage, arrange a suitable tile provider before rollout.

To create a local test APK, install the Android SDK and JDK, then run the following in `mobile/` after `npm ci`. For an existing generated Android project, regenerate from a clean checkout so stale native configuration is excluded.

```sh
npx expo prebuild --platform android
cd android
./gradlew :app:assembleRelease
```

Find the APK under `android/app/build/outputs/apk/release/`. Configure your own signing credentials for distribution. Test the map in Expo Go and with Metro stopped on the installed APK. Check marker details, category filters, zoom, attribution and optional GPS. For automated tests, intercept tile requests with fixtures.

## Student data

- Registration uses a unique case-insensitive username (3–24 letters, digits or underscores), password, first name, school or group, and class. Better Auth receives a random internal address under the reserved `students.invalid` domain. Students cannot receive reset mail there. No recovery workflow for username accounts is included. Students should keep their username and password safe.
- New student accounts use their username on leaderboards. Existing accounts without usernames retain their previous shortened display names. The journal shows up to 50 recent observations. Photos are re-encoded on mobile before upload.
- Location is optional. Each request samples foreground readings for up to 15 seconds after permission, stopping at 15 m accuracy or better. Readings older than 15 seconds or less accurate than 100 m are discarded. Students can retry or remove a spot before submitting. Permission alone does not trigger tracking. Researchers can see exact submitted coordinates. The shared map rounds coordinates to two decimal places and shows quiz areas only after at least three attempts in a cell.
- Before conducting a study with children, establish your consent, access, retention and deletion procedures. The app does not manage guardian consent or automatic data expiry.

## Verification

Run `pnpm build` in both backend and frontend. In the mobile directory run `npm run typecheck` and `npx expo export --platform all` to check the production bundles. A bundle export does not produce a signed installable app.

Run `pnpm test:student` in the backend with `TEST_DATABASE_URL` exported for an isolated, migrated PostgreSQL test database and the regular API environment variables present. The test skips without that variable. It exercises sign-up, signed sessions, role checks, quiz publishing, scoring, map rounding and review flags. It creates temporary records and signs local test URLs without sending requests to S3.

Use a physical phone to verify camera access, gallery selection, permission denial, GPS outdoors, map tiles, private bucket uploads and session restoration before field use.
