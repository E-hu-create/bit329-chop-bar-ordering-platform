// Today's menu as published by the vendor. S9 (vendor edits menu) will replace this file with real data.
const MENU = {
  date: '2026-12-21',
  items: [
    { id: 'waakye', name: 'Waakye with egg and gari', price: 20, photo: '🍛', soldOut: false },
    { id: 'banku', name: 'Banku with tilapia', price: 45, photo: '🐟', soldOut: false },
    { id: 'fufu', name: 'Fufu with light soup', price: 35, photo: '🍲', soldOut: true },
    { id: 'jollof', name: 'Jollof rice with chicken', price: 40, photo: '🍗', soldOut: false },
    { id: 'kenkey', name: 'Kenkey with fried fish', price: 25, photo: '🐠', soldOut: false },
  ],
};
if (typeof module !== 'undefined') module.exports = MENU;
