# FretGlass

A clean, ad-free iOS chords & tabs app with Apple's **Liquid Glass** interface (`expo-glass-effect`), dark & light modes, tappable chord diagrams, number-format guitar tablature, and automatic selection of the most popular / most liked Ultimate Guitar version for each song.

## Run on your iPhone with Expo Go

1. **Install Node.js** (if not installed yet on Arch / CachyOS):
   ```bash
   sudo pacman -S nodejs npm
   ```
2. **Install dependencies & align with your Expo Go SDK**:
   ```bash
   cd /home/aiken/.gemini/antigravity/scratch/fretglass
   npm install
   npx expo install --fix
   ```
3. **Start the dev server**:
   ```bash
   npx expo start
   ```
4. Install **Expo Go** from the iOS App Store, make sure your iPhone and computer are on the same Wi-Fi (or run `npx expo start --tunnel`), and scan the QR code with your iPhone's camera.
