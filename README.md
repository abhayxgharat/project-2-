# Mushroom Growth Assistant

A **100% offline mobile application** designed for mushroom farmers to track daily mushroom growth, understand every lifecycle stage, and follow practical cultivation instructions in **English** and **Marathi (मराठी)** — with **no internet connection required**.

---

## Download & Install APK (Android)

1. Go to the **[Releases](../../releases/latest)** section of this GitHub repository.
2. Download the **`app-debug.apk`** file to your Android phone.
3. Open your phone's **Files / File Manager** app and tap **`app-debug.apk`**.
4. If Android asks for permission, tap **Settings** → turn **Allow from this source** **ON**, then go back and tap **Install**.
5. If Google Play Protect shows a warning (normal for self-built APKs), tap **More details → Install anyway**.
6. Open **Mushroom Growth Assistant** — it works completely offline, even in **Airplane Mode**.

---

## Supported Mushroom Varieties

| Variety | Scientific Name | Cultivation Method | Lifecycle |
| --- | --- | --- | --- |
| **Button Mushroom** | *Agaricus bisporus* | Compost & casing bed | 35 days (Spawn Run → Casing → Pinning → Button Growth → Harvest) |
| **Oyster Mushroom** | *Pleurotus ostreatus* | Straw substrate bags | 28 days (Colonization → Bag Slitting & Pinning → Fruiting → Harvest & Flush 2) |

Each variety has its own separate lifecycle schedule, temperature/humidity targets, watering rules, ventilation guidelines, contamination warnings, and daily illustrations.

---

## Key Features

- **100% Offline Operation** — No cloud databases, login, external APIs, or internet-dependent images. All data and guides are bundled inside the app.
- **Simple 3-Step Setup** — Pick your mushroom variety, choose your plantation date (auto-calculates lifecycle day), and enter today's temperature and humidity.
- **Daily Growth Illustrations** — Individual day-by-day botanical illustrations (35 days for Button, 28 days for Oyster) with a **consistent human hand scale guide** so farmers can compare approximate mushroom size.
- **Daily Cultivation Instructions** — Evaluates entered temperature and humidity as **Suitable**, **Too High**, or **Too Low**, with practical advice for watering, fresh air, light, cleanliness, and contamination prevention.
- **Complete Growth Journey** — Timeline scrubber, full-cycle gallery, and side-by-side comparison of the previous day vs. selected day, clearly marking reached vs. future expected growth.
- **My Farm (Multi-Batch Manager)** — Manage multiple independent mushroom batches, switch active farms, log daily weather readings, and delete old records with confirmation.
- **Bilingual Support** — Instant offline switching between **English** and **मराठी (Marathi)**.
- **Local Data Persistence** — All farm records and preferences are saved locally in IndexedDB (with automatic fallback) so nothing is lost when closing or restarting the app.

---

## Building the APK from Source (Developers)

### Prerequisites
- [Node.js](https://nodejs.org/) (LTS)
- [Android Studio](https://developer.android.com/studio)

### Steps
```bash
# 1. Install dependencies
npm install --legacy-peer-deps

# 2. Build the offline web bundle (outputs to dist/)
npm run build

# 3. Install Capacitor and create the Android project
npm install @capacitor/core @capacitor/cli @capacitor/android --legacy-peer-deps
npx cap add android
npx cap sync android

# 4. Open in Android Studio
npx cap open android
```

In **Android Studio**, wait for Gradle sync to finish, then click:
**Build → Generate App Bundles or APKs → Generate APKs** *(or **Build Bundle(s) / APK(s) → Build APK(s)**)*.

The APK will be generated at:
```
android/app/build/outputs/apk/debug/app-debug.apk
```

---

## License

Built for offline agricultural education and mushroom cultivation assistance. Representative growth timelines and illustrations may vary based on strain, substrate moisture, and local growing-room conditions.
