# CampusStore

A campus essentials browsing app built with **Expo, React Native, TypeScript and Expo Router**. Students can look through stationery, midnight snacks, study gear, bottles and hostel room stuff, one category at a time.

It is a browsing app only. There is no login, backend, cart or checkout. The ADD button just shows a "cart coming soon" alert.

| Home | Search preview | Category (FlatList) |
| --- | --- | --- |
| ![Home](screenshots/01-home.png) | ![Search](screenshots/02-home-search.png) | ![Stationery](screenshots/03-category-stationery.png) |

| Valid but empty category | Invalid category id | Explore tab |
| --- | --- | --- |
| ![Empty](screenshots/04-category-empty.png) | ![Not found](screenshots/05-category-not-found.png) | ![Explore](screenshots/06-explore.png) |

## Run it

```bash
npm install
npx expo start
```

Scan the QR code with Expo Go, or press `a` for Android, `i` for iOS, `w` for web.

Type check:

```bash
npx tsc --noEmit
```

## Navigation flow

```text
Root Stack (src/app/_layout.tsx)
├── (tabs)  ← header hidden, native tab bar
│   ├── Home     (index.tsx)    search + "Shop by Category" grid
│   └── Explore  (explore.tsx)  about CampusStore
└── category/[id]               pushed on top of the tabs, shows a back button
```

1. App opens on the **Home** tab.
2. Tapping a `CategoryCard` calls `router.push({ pathname: '/category/[id]', params: { id: category.id } })`.
3. `category/[id].tsx` reads the id with `useLocalSearchParams<{ id: string }>()`.
4. `categories.find(...)` gets the category, `products.filter(...)` gets its products.
5. Three outcomes:
   - valid id with products → two-column `FlatList` of `ProductCard`s
   - valid id with zero products (`sports`) → `ListEmptyComponent` ("Nothing here yet")
   - unknown id (`/category/999`) → separate "Category not found" screen with a Back to Home button
6. The header back arrow (or Back to Home) returns to the tabs. Tabs are not shown on the category screen because it lives in the root Stack.

## Folder structure

```text
src/
  app/
    _layout.tsx          root Stack
    (tabs)/
      _layout.tsx        tab navigator (Home, Explore)
      index.tsx          Home screen
      explore.tsx        Explore screen
    category/
      [id].tsx           one dynamic screen for every category
  components/
    CategoryCard.tsx     reusable category tile
    ProductCard.tsx      reusable product card with ADD
    app-tabs.tsx         native tab bar (iOS / Android)
    app-tabs.web.tsx     simple bottom tab bar for web
  data/
    categories.ts        Category type + 6 categories
    products.ts          Product type + 12 products
  constants/theme.ts     colors used by the native tab bar
screenshots/             images used in this README
```

## TypeScript models

```ts
// src/data/categories.ts
export type Category = {
  id: string;
  name: string;
  image: string;
};

// src/data/products.ts
export type Product = {
  id: string;
  categoryId: string; // points at Category.id
  name: string;
  price: number;      // number in data, "₹" added in the UI
  quantity: string;   // pack size, e.g. "Pack of 5"
  image: string;
};
```

Component props:

```ts
type CategoryCardProps = { category: Category; onPress: (category: Category) => void };
type ProductCardProps  = { product: Product;  onAdd: (product: Product) => void };
```

Catalog: 6 categories, 12 products. Stationery 3, Midnight Snacks 3, Study Gear 2, Bottles & Flasks 2, Room Essentials 2, Sports Corner 0 (kept empty on purpose to show the empty state).

## Test scenarios

| # | Steps | Expected |
| --- | --- | --- |
| 1 | Open the app | Home shows header (name, tagline, location row), search box and the category grid |
| 2 | Type `gel pens` in search | ✕ clear button appears and "Searching for: gel pens" shows. Categories are not filtered |
| 3 | Type only spaces | No preview (text is trimmed), ✕ is still visible |
| 4 | Tap ✕ | Input clears, preview and ✕ disappear |
| 5 | Tap each of the 6 categories | Each opens `category/<id>` with the correct header title |
| 6 | Open Stationery | Header "Stationery · 3 items on campus", 2 cards per row, only stationery items |
| 7 | Tap ADD on "Gel Pen Set for Exam Season" | Alert "Cart coming soon" naming that product and ₹120. Nothing else changes |
| 8 | Open Sports Corner | "Nothing here yet" box (valid category, zero products) |
| 9 | Open `/category/999` (web URL, or `npx uri-scheme open campusstore://category/999`) | Red "Category not found" screen, no crash |
| 10 | Press back / Back to Home | Returns to Home with tabs visible |
| 11 | Switch to Explore and back | Both tabs work and Home keeps its layout |
| 12 | Run on a small phone | Text stays readable, Home scrolls, product names cut at 2 lines |

> Note: `Alert.alert` does nothing in React Native Web, so test ADD on a phone or emulator.

## Change summary per milestone

Each milestone is a commit with a tag (`assignment-1` to `assignment-5`).

### Assignment 1: Static home shell
- Home screen with header: app name, tagline "Ready for your next class" and campus location, built with `flexDirection: 'row'` rows.
- Uncontrolled search `TextInput` with a helpful placeholder.
- `ScrollView` with "Shop by Category" title and short intro.
- All styles in `StyleSheet.create`, all text inside `<Text>`, `SafeAreaView` for safe areas.
- Explore tab rewritten as a short "About CampusStore" screen.

### Assignment 2: Interactive home and category grid
- Controlled search (`useState` + `value` + `onChangeText`), ✕ clear button only when not empty, "Searching for: ..." preview when the trimmed text is not empty. No filtering.
- `Category` type and 6 categories in `src/data/categories.ts`.
- Reusable `CategoryCard` (`category` + `onPress` callback), rendered with `categories.map` (key `category.id`) in a 3-column `flexWrap` grid.
- Tapping a card showed an `Alert` with its name.

### Assignment 3: Category navigation
- Root `Stack` with the `(tabs)` group inside it. One dynamic `category/[id].tsx` route.
- Home pushes `{ pathname: '/category/[id]', params: { id } }` instead of the alert.
- Typed `useLocalSearchParams`, `categories.find`, `Stack.Screen` title `category?.name ?? 'Category'`.
- Unknown ids show "Category not found" without crashing.

### Assignment 4: Products and reusable cards
- `Product` type and 12 products linked by `categoryId`.
- Reusable `ProductCard` (`product` + typed `onAdd`) with image, 2-line name, pack size, ₹ price and ADD.
- Category screen filters with `products.filter(p => p.categoryId === id)` and renders with `ScrollView` + `map`.
- ADD shows a product-specific "Cart coming soon" alert. No cart state.

### Assignment 5: Complete browsing experience
- Product list moved from `ScrollView` + `map` to a `FlatList` with `data`, `renderItem`, `keyExtractor={item => item.id}` and `numColumns={2}`.
- `columnWrapperStyle` for even two-column rows, title and item count in `ListHeaderComponent`.
- `ListEmptyComponent` for a valid category with zero products (Sports Corner).
- Invalid ids return early with a separate "Category not found" view, so empty and invalid look different.
- Web tab bar simplified to Home / Explore at the bottom, unused starter template files removed.
- README now covers navigation flow, folder tree, models, test scenarios and screenshots.

---

# Week 3: Supabase backend and live catalogue

## Assignment 6: Database schema

The catalogue now lives in two PostgreSQL tables on Supabase.

```text
category (1) ──────< (many) products
  id          bigint PK, identity           id           bigint PK, identity
  name        text, NOT NULL, UNIQUE        category_id  bigint, NOT NULL, FK -> category.id
  image       text, NOT NULL                name         text, NOT NULL
  created_at  timestamptz, default now()    quantity     text, NOT NULL   (pack size, e.g. "Pack of 5")
                                            price        numeric(10,2), NOT NULL, CHECK price >= 0
                                            image        text, NOT NULL
                                            stock        integer, default 0, CHECK stock >= 0
                                            is_available boolean, default true
                                            created_at   timestamptz, default now()
```

- One category has many products, and every product belongs to exactly one category through `products.category_id -> category.id`.
- `ON DELETE RESTRICT` stops a category from being deleted while products still point at it, so there are never orphaned products.
- `quantity` is the pack size shown in the app. `stock` is how many units the shop has. They are different things.
- RLS is enabled on both tables from the start. Read policies come in Assignment 8 and there are no write policies.

Files:

| File | What it does |
| --- | --- |
| `database/schema.sql` | Creates both tables, constraints, index and enables RLS. Run once on a fresh project. |
| `database/tests/constraint-tests.sql` | Tries to insert bad data inside a transaction that is rolled back. Each rejection prints `PASS`. |

Constraint test results (`evidence/assignment-6/constraint-tests-output.txt`):

| Test | Result |
| --- | --- |
| New category gets a generated id | PASS |
| Duplicate category name | rejected (unique) |
| Category without image | rejected (not null) |
| Negative price / negative stock | rejected (check) |
| Product with `category_id = 999999` | rejected (foreign key) |
| Product with no category | rejected (not null) |
| Deleting a category that still has products | blocked (restrict) |
| Omitted stock / is_available / created_at | defaults applied |

## Assignment 7: Seed data and SQL queries

Catalogue: **6 categories, 18 products**.

| Category | Products | How it was added |
| --- | --- | --- |
| Stationery | 4 | `seed.sql` |
| Midnight Snacks | 5 (odd count, used to test the last grid row) | `seed.sql` |
| Study Gear | 3 | `seed.sql` |
| Bottles & Flasks | 3 | `seed.sql` |
| Room Essentials | 3 | `seed.sql` |
| Sports Corner | 0 (kept empty to test the empty state) | added by hand in Table Editor |

- `database/seed.sql` inserts 5 categories and 18 products in one batch. Product rows look up their category id by name with a JOIN, so nothing assumes ids are 1, 2, 3.
- Re-running the seed adds nothing: categories use `ON CONFLICT (name) DO NOTHING` and products skip any name that already exists in that category (`evidence/assignment-7/seed-rerun-output.txt`).
- **Manual insert:** Table Editor -> `category` -> Insert row -> name `Sports Corner`, image `https://placehold.co/300x300/FFEDD5/9A3412/png?text=Sports`. Leave id and created_at empty. This row is not in `seed.sql`, so the two methods never duplicate each other.
- Prices are plain numbers and quantity is a pack size. Images are **temporary** placehold.co PNG placeholders until real photos are available.

`database/queries.sql` answers the exercise questions (output in `evidence/assignment-7/queries-output.txt`):

| # | Question | Result on the seeded data |
| --- | --- | --- |
| 1 | All categories and all products | 6 categories, 18 products |
| 2 | Products in Stationery | 4 rows |
| 3 | Name contains "bottle" (any case, `ILIKE`) | Steel Insulated Water Bottle, Collapsible Silicone Bottle |
| 4 | Under ₹100, and all products cheapest first | 7 rows under ₹100 starting at Instant Masala Noodles ₹14 |
| 5 | Products joined to category names | 18 rows with category name |
| 6 | Count per category with `LEFT JOIN` | 4, 5, 3, 3, 3 and **0** for Sports Corner |
| 7 | Update one image with a targeted `WHERE`, then check | `UPDATE 1`, only Leak-proof Chai Flask changed |

## Assignment 8: Read-only Data API

The catalogue is public to read and nobody can change it from the app.

### Keys

| Key | Where it goes | Why |
| --- | --- | --- |
| Project URL | app `.env`, Postman environment | Just the address of the API |
| Publishable key (`sb_publishable_...`) | app `.env`, Postman `apikey` header | Meant to be public. It only identifies the project; grants and RLS decide what it can do |
| Database password | nowhere in this repo | Gives direct full database access |
| Secret / service-role key | nowhere in this repo | Skips RLS completely. Anyone who unzips the app bundle could read it |

### Three layers of access

1. **Table exposure** (Dashboard -> Data API): is the table reachable through the REST API at all? `category` and `products` in the `public` schema are exposed.
2. **Grants** (`GRANT` / `REVOKE`): which operations a role may run on the table. `anon` and `authenticated` get `SELECT` only. `INSERT`, `UPDATE` and `DELETE` are revoked, so writes fail with a `42501 permission denied` error.
3. **Row policies** (RLS): which rows a role can see. Every category is visible. Products are visible only when `is_available = true`. There are no write policies.

`database/permissions.sql` applies all of this and then prints the actual grants and policies so they can be checked (`evidence/assignment-8/grants-and-policies.txt`). It drops each policy before creating it, so running it twice never leaves duplicate policies.

Why both grants and RLS: Supabase used to grant `ALL` on new public tables to `anon`. With only RLS, a guest `PATCH` returns `[]` and quietly changes nothing. With the `REVOKE`, the same request is refused outright. Both runs are in `evidence/assignment-8/availability-and-revoke-control.txt`.

### Postman

Import `database/postman/campusstore.postman_collection.json` and `campusstore.postman_environment.example.json`, then fill in `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` locally. Do not save real values back into the repo.

| # | Request | Expected |
| --- | --- | --- |
| 1 | `GET /rest/v1/category?select=id,name,image&order=id.asc` | 200, all categories |
| 2 | `GET /rest/v1/products?select=...&order=id.asc` | 200, all available products, numeric prices |
| 3 | `GET /rest/v1/products?category_id=eq.<Stationery id>` | 200, only Stationery products (id is read from request 1, not hardcoded) |
| 4 | `GET /rest/v1/products?price=lt.100&order=price.asc` | 200, all below 100, ascending |
| 5 | `PATCH /rest/v1/products?id=eq.<id>` with the same price (no-op) | 401, code `42501` |
| 6 | `GET` that product again | price unchanged |
| 7 | `POST /rest/v1/products` | 401, denied |
| 8 | `DELETE /rest/v1/products?id=eq.<id>` | 401, denied |

The collection has 19 test assertions; the run output is in `evidence/assignment-8/postman-run.txt` (key redacted).

**is_available check:** set `Cold Coffee Can` to `is_available = false` in Table Editor, it disappears from the public GET, then set it back to `true` and it returns.

## Assignment 9: Expo connected to Supabase, live Home categories

### Setup

```bash
npm install
cp .env.example .env      # then fill in your project URL and PUBLISHABLE key
npx expo start -c         # -c clears the cache so new env values are picked up
```

```text
EXPO_PUBLIC_SUPABASE_URL=https://<your-project-ref>.supabase.co
EXPO_PUBLIC_SUPABASE_KEY=<publishable key>
```

`.env` is git-ignored. Only `.env.example` with blank values is committed.

### What changed

- `utils/supabase.ts` creates the client from the two `EXPO_PUBLIC_` values. If either is missing it exports `null`, and screens show a readable "Supabase is not configured" message instead of crashing.
- `Category` moved to `src/types/category.ts`. `toCategory` turns the numeric database id into a string because route params are strings.
- Home uses `useState` + `useEffect` to run `supabase.from('category').select('id,name,image').order('id')` once per mount. An `active` flag set to `false` in the cleanup stops a late response from updating the screen after it unmounts.
- Home shows four separate outcomes: a loading spinner, a request error with **Try again**, "No categories yet" for an empty table, or the `CategoryCard` grid. It never falls back to a local array.
- Search preview, clear button, tabs and category navigation are unchanged.

### Checkpoint limitation (fixed in Assignment 10)

At this milestone the category screen still reads `src/data/categories.ts` and `src/data/products.ts`. Their ids were changed to `'1'` to `'6'` to match the ids a fresh project gets from `seed.sql` plus the manual Sports Corner row, so tapping a live category still opens the right local screen. The local product list is the older 12-item list, not the 18 products in the database.

### Tests (`evidence/assignment-9/e2e-results.txt`, screenshots in `screenshots/assignment-9/`)

| Scenario | Result |
| --- | --- |
| Home lists the 6 database categories in id order | PASS |
| Slow request shows "Loading categories..." then the grid | PASS |
| Server failure shows the error and no cards; Try again recovers | PASS |
| Empty response shows "No categories yet" with no fallback cards | PASS |
| Rename + new image for category 1 in the database, reopen Home: new name shows with no code change | PASS |
| No `.env`: "Supabase is not configured" message, header and search still work | PASS |
| Search preview trims, does not filter, clear resets | PASS |
| Stationery opens `/category/1`, Sports Corner `/category/6` shows the empty state, `/category/999` shows not found | PASS |
