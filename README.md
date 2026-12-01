# CampusStore

A campus essentials browsing app built with Expo, React Native, TypeScript and Expo Router. Students can look through stationery, snacks, study gear, bottles and hostel room stuff. It is a browsing app only, no checkout.

## Run it

```bash
npm install
npx expo start
```

Then scan the QR code with Expo Go, or press `a` for Android / `i` for iOS / `w` for web.

## Change summary

### Assignment 1: Static home shell
- Home screen with a purple header: app name, tagline "Ready for your next class" and a campus location row (horizontal rows built with `flexDirection: 'row'`).
- Search box with a `TextInput` and a helpful placeholder (uncontrolled for now).
- `ScrollView` with the "Shop by Category" title and a short intro.
- All styles live in `StyleSheet.create`, every piece of text is inside `<Text>`, and the screen uses `SafeAreaView` from `react-native-safe-area-context`.
- Explore tab rewritten as a short "About CampusStore" screen.

### Assignment 2: Interactive home and category grid
- Search is now controlled: `searchQuery` lives in `useState` and is wired with `value` + `onChangeText`.
- A ✕ clear button shows up only when the input is not empty.
- When the trimmed text is not empty, a "Searching for: ..." preview appears. No filtering yet.
- `src/data/categories.ts` exports the `Category` type and 6 campus categories.
- `src/components/CategoryCard.tsx` is a reusable, accessible `Pressable` card that takes `category` and an `onPress(category)` callback.
- Home renders the grid with `categories.map` (key = `category.id`) in a 3-column `flexWrap` layout.
- Tapping a card shows an `Alert` with that category's name.
