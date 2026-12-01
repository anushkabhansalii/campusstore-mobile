export type Product = {
  id: string;
  categoryId: string; // must match a Category id from categories.ts
  name: string;
  price: number; // plain number, the ₹ sign is added in the UI
  quantity: string;
  image: string;
};

const placeholder = (bg: string, fg: string, label: string) =>
  `https://placehold.co/300x300/${bg}/${fg}/png?text=${encodeURIComponent(label)}`;

export const products: Product[] = [
  // STATIONERY
  {
    id: 'p-101',
    categoryId: 'stationery',
    name: 'Spiral Lecture Notebook (Ruled, A5)',
    price: 85,
    quantity: '200 pages',
    image: placeholder('E0E7FF', '3730A3', 'Notebook'),
  },
  {
    id: 'p-102',
    categoryId: 'stationery',
    name: 'Gel Pen Set for Exam Season',
    price: 120,
    quantity: 'Pack of 5',
    image: placeholder('E0E7FF', '3730A3', 'Gel Pens'),
  },
  {
    id: 'p-103',
    categoryId: 'stationery',
    name: 'Pastel Highlighters',
    price: 150,
    quantity: 'Pack of 6',
    image: placeholder('E0E7FF', '3730A3', 'Highlighters'),
  },

  // MIDNIGHT SNACKS
  {
    id: 'p-201',
    categoryId: 'snacks',
    name: 'Instant Masala Noodles',
    price: 14,
    quantity: '70 g',
    image: placeholder('FEF3C7', '92400E', 'Noodles'),
  },
  {
    id: 'p-202',
    categoryId: 'snacks',
    name: 'Roasted Peanut Chikki Bar',
    price: 25,
    quantity: '40 g',
    image: placeholder('FEF3C7', '92400E', 'Chikki'),
  },
  {
    id: 'p-203',
    categoryId: 'snacks',
    name: 'Cold Coffee Can',
    price: 60,
    quantity: '180 ml',
    image: placeholder('FEF3C7', '92400E', 'Cold Coffee'),
  },

  // STUDY GEAR
  {
    id: 'p-301',
    categoryId: 'study-gear',
    name: 'Scientific Calculator',
    price: 950,
    quantity: '1 unit',
    image: placeholder('DCFCE7', '166534', 'Calculator'),
  },
  {
    id: 'p-302',
    categoryId: 'study-gear',
    name: 'Clip-on LED Study Lamp',
    price: 399,
    quantity: '1 unit',
    image: placeholder('DCFCE7', '166534', 'Study Lamp'),
  },

  // BOTTLES & FLASKS
  {
    id: 'p-401',
    categoryId: 'bottles',
    name: 'Steel Insulated Water Bottle',
    price: 549,
    quantity: '750 ml',
    image: placeholder('CFFAFE', '155E75', 'Steel Bottle'),
  },
  {
    id: 'p-402',
    categoryId: 'bottles',
    name: 'Leak-proof Chai Flask',
    price: 299,
    quantity: '350 ml',
    image: placeholder('CFFAFE', '155E75', 'Chai Flask'),
  },

  // ROOM ESSENTIALS
  {
    id: 'p-501',
    categoryId: 'room',
    name: 'Fairy Lights for Hostel Room',
    price: 199,
    quantity: '5 m',
    image: placeholder('FCE7F3', '9D174D', 'Fairy Lights'),
  },
  {
    id: 'p-502',
    categoryId: 'room',
    name: 'Foldable Laundry Basket',
    price: 249,
    quantity: '1 unit',
    image: placeholder('FCE7F3', '9D174D', 'Laundry'),
  },

  // SPORTS CORNER has no products on purpose,
  // so the app can show the "valid but empty category" state.
];
