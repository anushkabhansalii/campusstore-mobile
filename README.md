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

### Assignment 3: Category navigation
- Root `src/app/_layout.tsx` is a `Stack`. The `(tabs)` group (Home + Explore, native tabs) sits inside it with no header.
- One dynamic route, `src/app/category/[id].tsx`, handles every category. No per-category screen files.
- Home calls `router.push({ pathname: '/category/[id]', params: { id: category.id } })` inside the card's press callback. The A2 alert is replaced by navigation.
- The category screen reads `id` with a typed `useLocalSearchParams<{ id: string }>()` and looks it up with `categories.find(item => item.id === id)`.
- Header title is set with `<Stack.Screen options={{ title: category?.name ?? 'Category' }} />`.
- An unknown id like `/category/999` shows "Category not found" with a button back to Home (falls back to `router.replace('/')` if there is no history).

### Assignment 4: Products and reusable cards
- `src/data/products.ts` exports the `Product` type (`id, categoryId, name, price, quantity, image`) and 12 campus products across 5 categories (2 to 3 each). Every `categoryId` matches a real `Category.id`.
- `src/components/ProductCard.tsx` takes `product: Product` and `onAdd: (product: Product) => void`. It shows the image, name (max 2 lines), pack size, ₹ price and an ADD button.
- The category screen uses `products.filter(product => product.categoryId === id)` and renders the cards with `ScrollView` + `map` (key = `product.id`) in a two-per-row wrap.
- ADD shows a product-specific "Cart coming soon" alert. No cart state, counters or storage.
- Unknown category handling from A3 is unchanged.
