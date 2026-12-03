# Zomato-style food app

A responsive React and Bootstrap learning project with a home carousel, searchable food grid, vegetarian and non-vegetarian pages, and login/signup forms.

## Run locally

Requires Node.js 20.19+ or 22.12+.

```sh
npm install
npm run dev
```

Open the local URL printed by Vite.

```sh
npm run build
npm run preview
```

## Structure

Each component has its own folder under `src/components/`:

- `Home/`: three-slide carousel, search, category cards, and featured dishes.
- `Food/`: shared food grid with search, cuisine filters, price/rating sorting, and selection totals.
- `Veg/` and `Nonveg/`: category-specific food pages.
- `Login/` and `Signup/`: Bootstrap forms with inline validation feedback and password visibility controls.
- `Navbar/`, `FoodCard/`, and `AuthLayout/`: shared UI.

Menu data is in `src/data/foods.js`; shared responsive styles are in `src/styles.css`.

## Demo limitations

This is not the official Zomato service. Authentication forms validate inputs locally but do not authenticate users, create accounts, send credentials, or store personal data. Use dummy credentials only. Food selections are held in memory and reset on refresh; checkout and delivery are not implemented. Menu information is illustrative. Food images load from Unsplash and require an internet connection.

For production hosting, configure the host to serve `index.html` for client-side routes such as `/veg` and `/login`.
