export type Category = {
  id: string;
  name: string;
  image: string;
};

// Placeholder images are PNGs so React Native's Image can render them on every platform.
const placeholder = (bg: string, fg: string, label: string) =>
  `https://placehold.co/300x300/${bg}/${fg}/png?text=${encodeURIComponent(label)}`;

export const categories: Category[] = [
  {
    id: 'stationery',
    name: 'Stationery',
    image: placeholder('E0E7FF', '3730A3', 'Stationery'),
  },
  {
    id: 'snacks',
    name: 'Midnight Snacks',
    image: placeholder('FEF3C7', '92400E', 'Snacks'),
  },
  {
    id: 'study-gear',
    name: 'Study Gear',
    image: placeholder('DCFCE7', '166534', 'Study Gear'),
  },
  {
    id: 'bottles',
    name: 'Bottles & Flasks',
    image: placeholder('CFFAFE', '155E75', 'Bottles'),
  },
  {
    id: 'room',
    name: 'Room Essentials',
    image: placeholder('FCE7F3', '9D174D', 'Hostel Room'),
  },
  {
    id: 'sports',
    name: 'Sports Corner',
    image: placeholder('FFEDD5', '9A3412', 'Sports'),
  },
];
