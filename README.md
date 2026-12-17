# CampusStore

A campus essentials browsing app built with **Expo, React Native, TypeScript, Expo Router and Supabase**. Students can look through stationery, midnight snacks, study gear, bottles and hostel room stuff, one category at a time. The catalogue lives in a Supabase (PostgreSQL) database, so the campus shop can change it without a new app release.

It is a read-only browsing app. There is no login, cart or checkout. The ADD button just shows a "cart coming soon" alert and writes nothing.

## Submission index

Everything for each assignment is in this repo. Click a tag to see the code at that milestone.

| Assignment | What it covers | Tag | Demo video (30–60 s) | Screenshots |
| --- | --- | --- | --- | --- |
| A1–5 | Home, search, navigation, products, FlatList (local data) | [assignment-1](https://github.com/anushkabhansalii/campusstore-mobile/tree/assignment-1) [assignment-2](https://github.com/anushkabhansalii/campusstore-mobile/tree/assignment-2) [assignment-3](https://github.com/anushkabhansalii/campusstore-mobile/tree/assignment-3) [assignment-4](https://github.com/anushkabhansalii/campusstore-mobile/tree/assignment-4) [assignment-5](https://github.com/anushkabhansalii/campusstore-mobile/tree/assignment-5) | [assignment-1-5-demo.mp4](demo/assignment-1-5-demo.mp4) | [1](screenshots/01-home.png) · [2](screenshots/03-category-stationery.png) |
| A6 | Supabase schema and constraints | [assignment-6](https://github.com/anushkabhansalii/campusstore-mobile/tree/assignment-6) | [assignment-6-demo.mp4](demo/assignment-6-demo.mp4) | [1](screenshots/assignment-6/table-definition-constraints.png) · [2](screenshots/assignment-6/foreign-key-rejects-orphan.png) |
| A7 | Seed data, manual insert, SQL queries | [assignment-7](https://github.com/anushkabhansalii/campusstore-mobile/tree/assignment-7) | [assignment-7-demo.mp4](demo/assignment-7-demo.mp4) | [1](screenshots/assignment-7/manual-insert-result.png) · [2](screenshots/assignment-7/count-per-category.png) |
| A8 | Read-only Data API, RLS, Postman | [assignment-8](https://github.com/anushkabhansalii/campusstore-mobile/tree/assignment-8) | [assignment-8-demo.mp4](demo/assignment-8-demo.mp4) | [1](screenshots/assignment-8/postman-app-get-categories-200.png) · [2](screenshots/assignment-8/postman-app-patch-denied-401.png) |
| A9 | Supabase client, live Home categories | [assignment-9](https://github.com/anushkabhansalii/campusstore-mobile/tree/assignment-9) | [assignment-9-demo.mp4](demo/assignment-9-demo.mp4) | [1](screenshots/live/01-home-live.png) · [2](screenshots/assignment-9/03-home-error.png) |
| A10 | Live category products, empty/not found, odd rows | [assignment-10](https://github.com/anushkabhansalii/campusstore-mobile/tree/assignment-10) | [assignment-10-demo.mp4](demo/assignment-10-demo.mp4) | [1](screenshots/live/03-category-odd-live.png) · [2](screenshots/live/04-category-empty-live.png) |

Test evidence: `evidence/` (one folder per assignment, plus `evidence/live` for the runs against the real Supabase project). Change summaries per milestone are further down this README.

| Home (live categories) | Category (live products) | Odd number of products |
| --- | --- | --- |
| ![Home](screenshots/live/01-home-live.png) | ![Stationery](screenshots/live/02-category-stationery-live.png) | ![Odd count](screenshots/live/03-category-odd-live.png) |

| Valid but empty category | Invalid category id | Request failed |
| --- | --- | --- |
| ![Empty](screenshots/live/04-category-empty-live.png) | ![Not found](screenshots/live/05-not-found-live.png) | ![Error](screenshots/assignment-10/06-category-error.png) |

The first five screenshots come from the live Supabase project. The request-failed screen was captured with a simulated server error, because a real outage cannot be triggered on demand.

## Setup

1. **Database** (your own Supabase project). In the SQL Editor, run these in order:
   1. `database/schema.sql`: tables, constraints, RLS
   2. `database/seed.sql`: 5 categories, 18 products
   3. Table Editor -> `category` -> Insert row: `Sports Corner` with image `https://placehold.co/300x300/FFEDD5/9A3412/png?text=Sports` (this is the manual insert, and it stays empty on purpose)
   4. `database/permissions.sql`: read-only grants and SELECT policies
   5. Dashboard -> Data API: make sure the `public` schema and the `category` and `products` tables are exposed
2. **App**

   ```bash
   npm install
   cp .env.example .env      # fill in project URL and PUBLISHABLE key
   npx expo start -c
   ```

   Scan the QR code with Expo Go, or press `a` for Android, `i` for iOS, `w` for web.

3. **Checks**

   ```bash
   npx tsc --noEmit
   ```

   Then run `database/postman/campusstore.postman_collection.json` in Postman with your URL and publishable key.

## Architecture

```text
React Native screens (Expo Router)
  Home: category grid          Category [id]: product grid
        │                               │
        └──────── utils/supabase.ts ────┘   createClient(URL, publishable key)
                        │ HTTPS (Data API)
                 Supabase PostgREST
                        │  grants: SELECT only
                        │  RLS: all categories, products where is_available
                 PostgreSQL: category 1 ──< many products
```

## Navigation flow

```text
Root Stack (src/app/_layout.tsx)
├── (tabs)  <- header hidden, native tab bar
│   ├── Home     (index.tsx)    search preview + live "Shop by Category" grid
│   └── Explore  (explore.tsx)  about CampusStore
└── category/[id]               pushed on top of the tabs, shows a back button
```

1. Home loads categories from Supabase and turns each numeric id into a string.
2. Tapping a `CategoryCard` calls `router.push({ pathname: '/category/[id]', params: { id: category.id } })`.
3. `category/[id].tsx` reads `id` with `useLocalSearchParams`, then runs two queries at once with `Promise.all`:
   - `category` filtered with `.eq('id', id).maybeSingle()` (zero or one row)
   - `products` filtered on the server with `.eq('category_id', id)`
4. The screen shows one of five outcomes:
   - loading
   - request failed, with Try again
   - "Category not found" for an id with no row, or an id that is not a number
   - "Nothing here yet" for a real category with zero products
   - the two-column `FlatList`
5. Back (header arrow or "Back to Home") returns to the tabs.

## Folder structure

```text
database/
  schema.sql              tables, constraints, RLS (A6)
  seed.sql                campus catalogue (A7)
  queries.sql             SQL exercises (A7)
  permissions.sql         grants + read policies (A8)
  tests/constraint-tests.sql
  postman/                collection + blank environment (A8)
utils/
  supabase.ts             Supabase client (null when .env is missing)
src/
  app/
    _layout.tsx           root Stack
    (tabs)/
      _layout.tsx         tab navigator (Home, Explore)
      index.tsx           Home screen
      explore.tsx         Explore screen
    category/
      [id].tsx            one dynamic screen for every category
  components/
    CategoryCard.tsx      reusable category tile
    ProductCard.tsx       reusable product card with ADD
    app-tabs.tsx          native tab bar (iOS / Android)
    app-tabs.web.tsx      bottom tab bar for web
  types/
    category.ts           Category type + toCategory
    product.ts            Product type + toProduct
  constants/theme.ts      colors used by the native tab bar
evidence/                 test output per assignment
screenshots/              images used in this README
.env.example              blank EXPO_PUBLIC_ placeholders
```

## TypeScript models

```ts
// src/types/category.ts
export type Category = {
  id: string;        // database bigint, stored as a string for routes
  name: string;
  image: string;
};

// src/types/product.ts
export type Product = {
  id: string;
  category_id: string; // points at Category.id
  name: string;
  price: number;       // numeric in the database, "₹" added in the UI
  quantity: string;    // pack size, e.g. "Pack of 5"
  image: string;
};
```

Component props:

```ts
type CategoryCardProps = { category: Category; onPress: (category: Category) => void };
type ProductCardProps  = { product: Product;  onAdd: (product: Product) => void };
```

## Test scenarios

Assignments 1 to 5 scenarios still apply (search preview, clear, tabs, back). The final end-to-end run is in `evidence/assignment-10/e2e-results.txt` (43/43 passed). A summary is in the Assignment 10 section below.

> `Alert.alert` does nothing in React Native Web, so the ADD alert was checked on a phone in Expo Go: tapping ADD in Midnight Snacks shows the "Cart coming soon" alert.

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

**Postman app screenshots** (live project, key hidden as `{{SUPABASE_PUBLISHABLE_KEY}}`): [GET categories 200](screenshots/assignment-8/postman-app-get-categories-200.png) · [GET products 200](screenshots/assignment-8/postman-app-get-products-200.png) · [PATCH denied 401 / 42501](screenshots/assignment-8/postman-app-patch-denied-401.png)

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

## Assignment 10: Live product catalogue

### What changed

- `Product` moved to `src/types/product.ts`. `categoryId` became `category_id` everywhere. `toProduct` turns the ids into strings and the price into a number.
- `category/[id].tsx` asks Supabase for the category (`.eq('id', id).maybeSingle()`) and its products (`.eq('category_id', id)`) at the same time with `Promise.all`. The products are filtered by the server, not by a local `filter`.
- The effect depends on `[id, reloadCount]`, so it fetches again when the route id changes or the user taps Try again. Each result is saved together with the id it was loaded for. Until a result for the current id arrives, the screen shows loading, so the previous category's products can never show under a new title. The `active` flag drops any late response from an older id.
- Loading, request failure, "Category not found" and a valid empty category are four separate screens. An id that is not a whole number (for example `abc`) is treated as not found without making a request.
- The grid is still a two-column `FlatList` with `keyExtractor`, a header with the real product count and a `ListEmptyComponent`. When the count is odd, one empty **layout cell** is added to the list the FlatList draws, so the last card keeps half the width. That cell is not a product, is never sent to the database and is not counted in the header.
- `src/data/categories.ts` and `src/data/products.ts` were deleted. All categories and products now come from Supabase.
- ADD is still only a product-specific "Cart coming soon" alert. There is no cart state, counter or storage.

### Tests (`evidence/assignment-10/e2e-results.txt`, screenshots in `screenshots/assignment-10/`)

All 43 checks passed against the database built from `database/*.sql`:

| Scenario | Result |
| --- | --- |
| Each of the 6 categories shows exactly its own database products (4, 5, 3, 3, 3, 0) | PASS |
| Header count matches the products and ignores the layout cell | PASS |
| Odd counts (5 and 3): the last card stays in the left column at the same width, and no extra ADD button appears | PASS |
| Sports Corner (real, zero products) shows "Nothing here yet" | PASS |
| `/category/999`, `/category/0`, `/category/abc` show "Category not found" | PASS |
| Slow request shows "Loading products..." | PASS |
| Failed request shows its own error screen; Try again loads the products | PASS |
| Switching `/category/1` to `/category/2` while 1 is still loading shows only category 2 | PASS |
| Price changed in the database (₹120 to ₹135) shows after reopening | PASS |
| New product inserted in the database appears (count 4 to 5) | PASS |
| Product set to `is_available = false` disappears (RLS) | PASS |
| Temporary empty category shows the empty state; after deleting it the same id shows not found | PASS |
| Back after every category, Back to Home from a deep link, Home and Explore tabs, search preview and clear | PASS |
| No `.env`: category screen shows the configuration error | PASS |
| 320 px wide phone: still two columns, nothing off screen | PASS |
| No JavaScript errors in the browser console | PASS |

Other checks: `npx tsc --noEmit` passes, Expo's ESLint config reports no problems, and the web, Android and iOS bundles all build.

### Known limitations

- Product and category images are temporary placehold.co PNGs. If that host is slow or blocked, the image box shows its grey background, and the rest of the card still works.
- `Alert.alert` is not supported on web. The ADD alert was checked on a phone in Expo Go.

## Live verification on the Supabase project

After the database files were run on the real project (schema, seed, manual Sports Corner row, permissions):

| Check | Result | Evidence |
| --- | --- | --- |
| Manual Table Editor insert (Sports Corner, id 6) | done | `screenshots/assignment-7/manual-insert-form.png`, `manual-insert-result.png` |
| Seed loaded 18 products | done | `screenshots/assignment-7/seed-products-count.png` |
| Read policies: 2 SELECT policies for anon + authenticated, products limited to `is_available = true` | done | `screenshots/assignment-8/policies-live.png` |
| Postman collection against the live Data API | 19/19 assertions passed, PATCH / POST / DELETE all `401` with `42501` | `evidence/live/postman-run-live.txt` |
| App (web build) against the live project: Home, all 6 categories, product lists match the API, odd rows, empty, not found, search | 24/24 passed | `evidence/live/app-e2e-live.txt`, `screenshots/live/` |

Checked on a phone in Expo Go against the live project: Home, Sports Corner empty state, and the ADD alert in Midnight Snacks.

Loading, request-failure, live-edit and route-switching behaviour was tested against a local database built from the same SQL files (`evidence/assignment-9`, `evidence/assignment-10`).
