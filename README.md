# Flavor Odyssey

Async JavaScript project that consumes [TheMealDB](https://www.themealdb.com/api.php) public API via multiple endpoints (categories, search, filter, lookup, random). It demonstrates promise handling with `fetch`, parameterized queries, looping through data sets, and a polished UX/UI built with vanilla HTML/CSS/JS.

## Features
- Search meals by keyword with live results grid.
- Filter by category using data pulled from the categories endpoint.
- Pull random "surprise" meals and open rich detail views.
- Modal recipe viewer that fetches lookup data on demand and loops through all ingredient slots.
- Responsive glassmorphism-inspired UI with focus states and accessible semantics.

## Getting started
1. Open `index.html` in any modern browser (no build step required).
2. Run a keyword search and/or choose a category, then click `Run fetch()`.
3. Explore recipes, open a card to view detailed instructions and ingredients, or use **Surprise me** for a random fetch.

The project purposely avoids keys/secret management and relies solely on free endpoints, aligning with the assignment constraints.
