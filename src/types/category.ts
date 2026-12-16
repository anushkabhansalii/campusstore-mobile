// Category as the app uses it. The database id is a number, but it is stored as a string
// here because route params are always strings.
export type Category = {
  id: string;
  name: string;
  image: string;
};

// Shape of a row returned by Supabase before normalising
export type CategoryRow = {
  id: number;
  name: string;
  image: string;
};

export const toCategory = (row: CategoryRow): Category => ({
  id: String(row.id),
  name: row.name,
  image: row.image,
});
