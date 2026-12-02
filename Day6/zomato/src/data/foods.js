export const foods = [
  { id: 1, name: 'Margherita pizza', restaurant: 'The Pizza Project', category: 'veg', cuisine: 'Italian', price: 249, rating: '4.5', time: '25-30', image: 'photo-1579751626657-72bc17010498', label: 'Bestseller' },
  { id: 2, name: 'Hyderabadi chicken biryani', restaurant: 'Biryani & Beyond', category: 'nonveg', cuisine: 'Biryani', price: 299, rating: '4.8', time: '30-35', image: 'photo-1633945274405-b6c8069047b0', label: 'Most loved' },
  { id: 3, name: 'Paneer butter masala', restaurant: 'The Indian Kitchen', category: 'veg', cuisine: 'North Indian', price: 229, rating: '4.6', time: '20-30', image: 'photo-1631452180519-c014fe946bc7', label: 'Comfort food' },
  { id: 4, name: 'Crispy chicken burger', restaurant: 'Between the Buns', category: 'nonveg', cuisine: 'Burgers', price: 189, rating: '4.4', time: '20-25', image: 'photo-1568901346375-23c9450c58cd', label: 'Freshly made' },
  { id: 5, name: 'Garden fresh bowl', restaurant: 'The Green Table', category: 'veg', cuisine: 'Healthy', price: 199, rating: '4.7', time: '15-20', image: 'photo-1512621776951-a57141f2eefd', label: 'Feel-good food' },
  { id: 6, name: 'Chicken tikka platter', restaurant: 'Tandoor Tales', category: 'nonveg', cuisine: 'North Indian', price: 349, rating: '4.7', time: '30-40', image: 'photo-1532550907401-a500c9a57435', label: 'Chef special' },
  { id: 7, name: 'Creamy pesto pasta', restaurant: 'Little Italy', category: 'veg', cuisine: 'Italian', price: 279, rating: '4.5', time: '25-30', image: 'photo-1473093295043-cdd812d0e601', label: 'A little indulgence' },
  { id: 8, name: 'Grilled salmon bowl', restaurant: 'Fresh Catch', category: 'nonveg', cuisine: 'Healthy', price: 429, rating: '4.6', time: '30-35', image: 'photo-1467003909585-2f8a72700288', label: 'Fresh favourites' },
];

export const foodImage = (image, width = 700) =>
  `https://images.unsplash.com/${image}?auto=format&fit=crop&w=${width}&q=80`;
