# TaskFlow — APK Generation via Capacitor + GitHub Actions

## Files to replace/add in your project

| File | Action |
|------|--------|
| `package.json` | Replace (adds Capacitor deps) |
| `vite.config.ts` | Replace (adds `base: './'`) |
| `capacitor.config.ts` | Add new file (root of project) |
| `.github/workflows/build-apk.yml` | Add new file |

---

## Step-by-step setup (run locally once)

### 1. Replace files
Copy the 4 files from this package into your project root.

### 2. Install dependencies
```bash
npm install
```

### 3. Add Android platform (run ONCE locally — needs Android Studio or SDK)
```bash
npx cap add android
```
This creates the `android/` folder. **Commit this folder to GitHub.**

### 4. Push to GitHub
```bash
git add .
git commit -m "Add Capacitor Android support"
git push
```

---

## GitHub Actions builds APK automatically

Every push to `main`/`master` triggers the workflow:
1. Builds the Vite app (`npm run build`)
2. Syncs to Capacitor Android (`cap sync`)
3. Builds debug APK via Gradle
4. Uploads APK as a **downloadable artifact**

### Download APK:
Go to **GitHub → Actions → Latest run → Artifacts → taskflow-debug-apk**

---

## If you don't have Android Studio locally

Use **GitHub Codespaces** or just push the files and let Actions handle everything after step 3 below:

### Alternative: Bootstrap android/ folder via Docker (no Android Studio needed)
```bash
# Run in project root
docker run --rm -v $(pwd):/app -w /app node:20 bash -c "
  npm install && 
  npm run build && 
  npx cap add android
"
```
Then commit the generated `android/` folder.

---

## App details (from capacitor.config.ts)
- **App ID:** `com.taskflow.app` (change if needed)
- **App Name:** TaskFlow
- **Web dir:** `dist`

To change App ID, edit `capacitor.config.ts` → `appId` field.

---

## Signing a Release APK (optional, for Play Store)

The workflow above builds a **debug APK** (works on any device, not Play Store ready).

For a signed release APK:
1. Generate a keystore: `keytool -genkey -v -keystore taskflow.jks -alias taskflow -keyalg RSA -keysize 2048 -validity 10000`
2. Add to GitHub Secrets: `KEYSTORE_BASE64`, `KEY_ALIAS`, `KEY_PASSWORD`, `STORE_PASSWORD`
3. Update the workflow to use `assembleRelease` with signing config
