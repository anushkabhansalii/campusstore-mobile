import type { Category } from '@/types/category';

// TEMPORARY (Assignment 9 checkpoint): Home now loads categories from Supabase.
// The category screen still uses this local list until Assignment 10, so the ids
// match the ids a fresh project gets from database/seed.sql (1-5) plus the manual
// Sports Corner row (6).

// Placeholder images are PNGs so React Native's Image can render them on every platform.
const placeholder = (bg: string, fg: string, label: string) =>
  `https://placehold.co/300x300/${bg}/${fg}/png?text=${encodeURIComponent(label)}`;

export const categories: Category[] = [
  {
    id: '1',
    name: 'Stationery',
    image: placeholder('E0E7FF', '3730A3', 'Stationery'),
  },
  {
    id: '2',
    name: 'Midnight Snacks',
    image: placeholder('FEF3C7', '92400E', 'Snacks'),
  },
  {
    id: '3',
    name: 'Study Gear',
    image: placeholder('DCFCE7', '166534', 'Study Gear'),
  },
  {
    id: '4',
    name: 'Bottles & Flasks',
    image: placeholder('CFFAFE', '155E75', 'Bottles'),
  },
  {
    id: '5',
    name: 'Room Essentials',
    image: placeholder('FCE7F3', '9D174D', 'Hostel Room'),
  },
  {
    id: '6',
    name: 'Sports Corner',
    image: placeholder('FFEDD5', '9A3412', 'Sports'),
  },
];
