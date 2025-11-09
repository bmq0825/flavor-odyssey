const API_ROOT = 'https://www.themealdb.com/api/json/v1/1';

const searchForm = document.getElementById('searchForm');
const searchInput = document.getElementById('searchInput');
const categorySelect = document.getElementById('categorySelect');
const limitInput = document.getElementById('limitInput');
const resultsTitle = document.getElementById('resultsTitle');
const statusChip = document.getElementById('statusChip');
const resultsGrid = document.getElementById('resultsGrid');
const emptyState = document.getElementById('emptyState');
const randomBtn = document.getElementById('randomBtn');

const dialog = document.getElementById('mealDialog');
const closeDialogBtn = document.getElementById('closeDialog');
const dialogTitle = document.getElementById('dialogTitle');
const dialogImage = document.getElementById('dialogImage');
const dialogInstructions = document.getElementById('dialogInstructions');
const dialogTags = document.getElementById('dialogTags');
const ingredientsList = document.getElementById('ingredientsList');
const dialogLink = document.getElementById('dialogLink');

const mealCardTemplate = document.getElementById('mealCardTemplate');

const state = {
  meals: [],
  lastQuery: '',
  lastCategory: ''
};

init();

async function init() {
  await loadCategories();
  attachEvents();
}

function attachEvents() {
  searchForm.addEventListener('submit', async event => {
    event.preventDefault();
    const query = searchInput.value.trim();
    const category = categorySelect.value;
    const limit = Number(limitInput.value) || 9;

    if (!query && !category) {
      setStatus('Idle');
      updateTitle('Waiting for your first query…');
      renderMeals([]);
      return;
    }

    await performSearch({ query, category, limit });
  });

  randomBtn.addEventListener('click', async () => {
    setStatus('Loading random…');
    const meal = await fetchJSON(`${API_ROOT}/random.php`)
      .then(data => data?.meals?.[0])
      .catch(handleError);

    if (meal) {
      openMealDialog(meal);
      setStatus('Random ready');
    }
  });

  closeDialogBtn.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
}

async function loadCategories() {
  setStatus('Loading categories…');
  const data = await fetchJSON(`${API_ROOT}/categories.php`).catch(handleError);
  const categories = data?.categories ?? [];

  categories
    .sort((a, b) => a.strCategory.localeCompare(b.strCategory))
    .forEach(category => {
      const option = document.createElement('option');
      option.value = category.strCategory;
      option.textContent = category.strCategory;
      categorySelect.append(option);
    });

  setStatus('Categories ready');
}

async function performSearch({ query, category, limit }) {
  setStatus('Fetching…');
  state.lastQuery = query;
  state.lastCategory = category;

  const meals = await queryMeals({ query, category, limit }).catch(handleError);
  if (!meals) return;

  state.meals = meals;
  updateTitle(
    meals.length
      ? `${meals.length} curated ${meals.length === 1 ? 'result' : 'results'}`
      : 'No matches found'
  );
  renderMeals(meals);
  setStatus(meals.length ? 'Done' : 'Empty');
}

async function queryMeals({ query, category, limit }) {
  let meals = [];

  if (query) {
    const searchData = await fetchJSON(`${API_ROOT}/search.php?s=${encodeURIComponent(query)}`);
    meals = searchData?.meals ?? [];

    if (category) {
      meals = meals.filter(meal => meal.strCategory === category);
    }
  } else if (category) {
    const filterData = await fetchJSON(`${API_ROOT}/filter.php?c=${encodeURIComponent(category)}`);
    const filteredMeals = filterData?.meals ?? [];

    const detailedMeals = await Promise.all(
      filteredMeals.slice(0, limit).map(async meal => {
        const data = await fetchJSON(`${API_ROOT}/lookup.php?i=${meal.idMeal}`);
        return data?.meals?.[0];
      })
    );
    meals = detailedMeals.filter(Boolean);
  }

  return meals.slice(0, limit);
}

function renderMeals(meals) {
  resultsGrid.innerHTML = '';

  if (!meals.length) {
    emptyState.hidden = false;
    return;
  }

  emptyState.hidden = true;

  const fragment = document.createDocumentFragment();
  meals.forEach(meal => fragment.appendChild(createMealCard(meal)));
  resultsGrid.appendChild(fragment);
}

function createMealCard(meal) {
  const clone = mealCardTemplate.content.cloneNode(true);
  const card = clone.querySelector('.card');
  const image = clone.querySelector('img');
  const chip = clone.querySelector('.chip');
  const title = clone.querySelector('h3');
  const description = clone.querySelector('p');
  const button = clone.querySelector('button');

  image.src = meal.strMealThumb;
  image.alt = `Photo of ${meal.strMeal}`;
  chip.textContent = `${meal.strArea} · ${meal.strCategory}`;
  title.textContent = meal.strMeal;
  description.textContent = meal.strInstructions
    .split('.')
    .slice(0, 2)
    .join('. ')
    .trim()
    .concat('…');

  button.addEventListener('click', async () => {
    const details = await fetchJSON(`${API_ROOT}/lookup.php?i=${meal.idMeal}`).catch(handleError);
    openMealDialog(details?.meals?.[0] ?? meal);
  });

  return clone;
}

function openMealDialog(meal) {
  dialogTitle.textContent = meal.strMeal;
  dialogImage.src = meal.strMealThumb;
  dialogImage.alt = `Hero shot of ${meal.strMeal}`;
  dialogInstructions.textContent = meal.strInstructions;
  dialogTags.textContent = [meal.strArea, meal.strCategory, meal.strTags]
    .filter(Boolean)
    .join(' · ');

  const ingredients = collectIngredients(meal);
  ingredientsList.innerHTML = '';
  ingredients.forEach(entry => {
    const li = document.createElement('li');
    li.textContent = entry;
    ingredientsList.appendChild(li);
  });

  dialogLink.href = meal.strYoutube || meal.strSource || '#';
  dialog.showModal();
}

function collectIngredients(meal) {
  const entries = [];
  for (let i = 1; i <= 20; i += 1) {
    const ingredient = meal[`strIngredient${i}`];
    const measure = meal[`strMeasure${i}`];
    if (ingredient && ingredient.trim()) {
      entries.push(`${measure?.trim() ?? ''} ${ingredient}`.trim());
    }
  }
  return entries;
}

async function fetchJSON(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }
  return response.json();
}

function handleError(error) {
  console.error(error);
  setStatus('Error');
  updateTitle('Something went wrong – try again.');
}

function setStatus(text) {
  statusChip.textContent = text;
}

function updateTitle(text) {
  resultsTitle.textContent = text;
}
