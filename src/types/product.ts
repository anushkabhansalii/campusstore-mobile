// Product as the app uses it. ids are strings for routing and keys; price is always a number.
export type Product = {
  id: string;
  category_id: string; // points at Category.id
  name: string;
  price: number; // plain number, the ₹ sign is added in the UI
  quantity: string; // pack size, e.g. "Pack of 5"
  image: string;
};

// Shape of a row returned by Supabase. numeric columns can arrive as strings, so price is normalised.
export type ProductRow = {
  id: number;
  category_id: number;
  name: string;
  price: number | string;
  quantity: string;
  image: string;
};

export const toProduct = (row: ProductRow): Product => ({
  id: String(row.id),
  category_id: String(row.category_id),
  name: row.name,
  price: Number(row.price),
  quantity: row.quantity,
  image: row.image,
});
