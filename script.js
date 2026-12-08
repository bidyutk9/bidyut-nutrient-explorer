
/* =====================================================
   BIDYUT NUTRIENT EXPLORER
   Food Nutrition Calculator
   Created by Bidyut Kalita
   ===================================================== */

"use strict";

// -----------------------------------------------------
// ELEMENTS
// -----------------------------------------------------

const $ = (id) => document.getElementById(id);

const foodSearch = $("foodSearch");
const searchBtn = $("searchBtn");
const suggestions = $("suggestions");
const foodResults = $("foodResults");
const selectedFoodsContainer = $("selectedFoods");
const databaseCount = $("databaseCount");

const calculateBtn = $("calculateBtn");
const clearAllBtn = $("clearAllBtn");
const downloadBtn = $("downloadBtn");

const nutritionSection = $("nutritionSection");
const nutrientTableBody = $("nutrientTableBody");
const foodBreakdown = $("foodBreakdown");

const themeToggle = $("themeToggle");
const languageSelect = $("languageSelect");

// -----------------------------------------------------
// STATE
// -----------------------------------------------------

let foods = [];
let selectedFoods = [];
let activeCategory = "All";
let lastReport = null;

// -----------------------------------------------------
// NUTRIENT DEFINITIONS
// -----------------------------------------------------

const nutrientDefinitions = [
  { key: "calories", name: "Calories", unit: "kcal" },
  { key: "protein", name: "Protein", unit: "g" },
  { key: "carbs", name: "Carbohydrates", unit: "g" },
  { key: "fat", name: "Total Fat", unit: "g" },
  { key: "fibre", name: "Dietary Fibre", unit: "g" },
  { key: "sugar", name: "Total Sugars", unit: "g" },

  { key: "calcium", name: "Calcium", unit: "mg" },
  { key: "iron", name: "Iron", unit: "mg" },
  { key: "potassium", name: "Potassium", unit: "mg" },
  { key: "sodium", name: "Sodium", unit: "mg" },
  { key: "magnesium", name: "Magnesium", unit: "mg" },
  { key: "zinc", name: "Zinc", unit: "mg" },
  { key: "phosphorus", name: "Phosphorus", unit: "mg" },

  { key: "vitamin_a", name: "Vitamin A", unit: "µg RAE" },
  { key: "vitamin_c", name: "Vitamin C", unit: "mg" },
  { key: "vitamin_d", name: "Vitamin D", unit: "µg" },
  { key: "vitamin_e", name: "Vitamin E", unit: "mg" },
  { key: "vitamin_k", name: "Vitamin K", unit: "µg" },

  { key: "vitamin_b1", name: "Vitamin B1 (Thiamin)", unit: "mg" },
  { key: "vitamin_b2", name: "Vitamin B2 (Riboflavin)", unit: "mg" },
  { key: "vitamin_b3", name: "Vitamin B3 (Niacin)", unit: "mg" },
  { key: "vitamin_b6", name: "Vitamin B6", unit: "mg" },
  { key: "vitamin_b9", name: "Vitamin B9 (Folate)", unit: "µg" },
  { key: "vitamin_b12", name: "Vitamin B12", unit: "µg" }
];

// -----------------------------------------------------
// LOAD DATABASE
// -----------------------------------------------------

async function loadFoodDatabase() {
  try {
    databaseCount.textContent = "Loading...";

    const response = await fetch("data/foods.json");

    if (!response.ok) {
      throw new Error("Could not load food database.");
    }

    const data = await response.json();

    if (!Array.isArray(data)) {
      throw new Error("Food database format is invalid.");
    }

    foods = data.filter(food =>
      food &&
      food.id &&
      food.name &&
      food.category &&
      food.nutrients
    );

    databaseCount.textContent = `${foods.length} foods available`;

    renderFoodResults();

  } catch (error) {
    console.error(error);

    databaseCount.textContent = "Database error";

    foodResults.textContent =
      "Unable to load the food database. Please refresh the page.";
  }
}

// -----------------------------------------------------
// SEARCH HELPERS
// -----------------------------------------------------

function normalizeText(value) {
  return String(value || "")
    .toLocaleLowerCase()
    .trim();
}

function matchesFood(food, query) {
  const search = normalizeText(query);

  if (!search) return false;

  const searchableText = [
    food.name,
    food.category,
    food.food_type,
    ...(food.aliases || [])
  ].map(normalizeText);

  return searchableText.some(value =>
    value.includes(search)
  );
}

function findFoodByName(query) {
  const search = normalizeText(query);

  return foods.find(food =>
    normalizeText(food.name) === search ||
    (food.aliases || []).some(alias =>
      normalizeText(alias) === search
    )
  );
}

// -----------------------------------------------------
// SEARCH RESULTS
// -----------------------------------------------------

function renderFoodResults() {
  const query = foodSearch.value.trim();

  let results = foods;

  if (query) {
    results = foods.filter(food =>
      matchesFood(food, query)
    );
  } else if (activeCategory !== "All") {
    results = foods.filter(food =>
      food.category === activeCategory
    );
  } else {
    results = [];
  }

  const visibleResults = results.slice(0, 30);

  foodResults.replaceChildren();

  if (visibleResults.length === 0) {
    const message = document.createElement("p");
    message.className = "empty-message";

    message.textContent = query
      ? "No matching food found. Try another name."
      : activeCategory === "All"
        ? "Search for a food or select a category."
        : "No foods in this category yet.";

    foodResults.appendChild(message);
    return;
  }

  visibleResults.forEach(food => {
    const card = document.createElement("article");
    card.className = "food-card";

    const name = document.createElement("h3");
    name.textContent = food.name;

    const category = document.createElement("p");
    category.textContent =
      `${food.category} • ${food.food_type || "Food"}`;

    const calories = document.createElement("p");
    const calorieValue = food.nutrients.calories;

    calories.textContent =
      calorieValue == null
        ? "Calories: Not available"
        : `Calories: ${calorieValue} kcal / 100 g`;

    const addButton = document.createElement("button");
    addButton.type = "button";
    addButton.textContent = "＋ Add Food";

    addButton.addEventListener("click", () => {
      addFood(food.id);
    });

    card.append(name, category, calories, addButton);
    foodResults.appendChild(card);
  });

  if (results.length > 30) {
    const note = document.createElement("p");
    note.className = "empty-message";
    note.textContent =
      `Showing 30 of ${results.length} results. Refine your search.`;

    foodResults.appendChild(note);
  }
}

// -----------------------------------------------------
// SEARCH SUGGESTIONS
// -----------------------------------------------------

function renderSuggestions() {
  const query = foodSearch.value.trim();

  suggestions.replaceChildren();

  if (query.length < 2) {
    suggestions.style.display = "none";
    return;
  }

  const results = foods
    .filter(food => matchesFood(food, query))
    .slice(0, 6);

  if (!results.length) {
    suggestions.style.display = "none";
    return;
  }

  results.forEach(food => {
    const button = document.createElement("button");

    button.type = "button";
    button.className = "suggestion-item";
    button.textContent = food.name;

    button.addEventListener("click", () => {
      foodSearch.value = food.name;
      suggestions.style.display = "none";
      renderFoodResults();
    });

    suggestions.appendChild(button);
  });

  suggestions.style.display = "block";
}

// -----------------------------------------------------
// ADD FOOD
// -----------------------------------------------------

function addFood(foodId) {
  const food = foods.find(item => item.id === foodId);

  if (!food) return;

  const existing = selectedFoods.find(item =>
    item.foodId === foodId
  );

  if (existing) {
    existing.quantity += 100;
  } else {
    selectedFoods.push({
      foodId,
      quantity: 100
    });
  }

  renderSelectedFoods();

  nutritionSection.classList.add("hidden");
  lastReport = null;
}

// -----------------------------------------------------
// SELECTED FOOD LIST
// -----------------------------------------------------

function renderSelectedFoods() {
  selectedFoodsContainer.replaceChildren();

  if (!selectedFoods.length) {
    const message = document.createElement("p");
    message.className = "empty-message";
    message.textContent =
      "No foods selected yet. Search and add some foods.";

    selectedFoodsContainer.appendChild(message);
    return;
  }

  selectedFoods.forEach((item, index) => {
    const food = foods.find(food =>
      food.id === item.foodId
    );

    if (!food) return;

    const row = document.createElement("div");
    row.className = "selected-food";

    const details = document.createElement("div");

    const name = document.createElement("h4");
    name.textContent = food.name;

    const type = document.createElement("small");
    type.textContent =
      `${food.food_type || "Food"} • grams`;

    details.append(name, type);

    const quantity = document.createElement("input");

    quantity.className = "quantity-input";
    quantity.type = "number";
    quantity.min = "0.1";
    quantity.max = "100000";
    quantity.step = "any";
    quantity.value = item.quantity;
    quantity.setAttribute(
      "aria-label",
      `Quantity in grams for ${food.name}`
    );

    quantity.addEventListener("change", () => {
      const value = Number(quantity.value);

      if (!Number.isFinite(value) || value <= 0) {
        quantity.value = item.quantity;
        return;
      }

      if (value > 100000) {
        quantity.value = item.quantity;
        alert("Maximum quantity is 100,000 grams.");
        return;
      }

      item.quantity = value;
      invalidateReport();
    });

    const remove = document.createElement("button");

    remove.className = "remove-btn";
    remove.type = "button";
    remove.textContent = "Remove";

    remove.addEventListener("click", () => {
      selectedFoods.splice(index, 1);
      renderSelectedFoods();
      invalidateReport();
    });

    row.append(details, quantity, remove);

    selectedFoodsContainer.appendChild(row);
  });
}

// -----------------------------------------------------
// REPORT INVALIDATION
// -----------------------------------------------------

function invalidateReport() {
  nutritionSection.classList.add("hidden");
  lastReport = null;
}

// -----------------------------------------------------
// NUTRITION CALCULATION
// -----------------------------------------------------

function calculateFoodNutrition(food, quantity) {
  const result = {};

  nutrientDefinitions.forEach(definition => {
    const original = food.nutrients[definition.key];

    if (
      original === null ||
      original === undefined ||
      !Number.isFinite(Number(original))
    ) {
      result[definition.key] = null;
    } else {
      result[definition.key] =
        Number(original) * quantity / 100;
    }
  });

  return result;
}

function calculateTotalNutrition(items) {
  const totals = {};
  const incomplete = {};

  nutrientDefinitions.forEach(definition => {
    totals[definition.key] = 0;
    incomplete[definition.key] = false;
  });

  items.forEach(item => {
    Object.entries(item.nutrition).forEach(([key, value]) => {
      if (value === null) {
        incomplete[key] = true;
      } else {
        totals[key] += value;
      }
    });
  });

  return { totals, incomplete };
}

function formatNumber(value) {
  if (value === null || !Number.isFinite(value)) {
    return "Not available";
  }

  return Number(value.toFixed(2)).toLocaleString("en-IN", {
    maximumFractionDigits: 2
  });
}

// -----------------------------------------------------
// CALCULATE REPORT
// -----------------------------------------------------

function calculateNutrition() {
  if (!selectedFoods.length) {
    alert("Please add at least one food.");
    return;
  }

  const items = selectedFoods.map(item => {
    const food = foods.find(food =>
      food.id === item.foodId
    );

    return {
      food,
      quantity: item.quantity,
      nutrition: calculateFoodNutrition(
        food,
        item.quantity
      )
    };
  });

  const { totals, incomplete } =
    calculateTotalNutrition(items);

  lastReport = {
    items,
    totals,
    incomplete
  };

  renderNutritionReport(lastReport);

  nutritionSection.classList.remove("hidden");

  nutritionSection.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });
}

// -----------------------------------------------------
// DISPLAY NUTRITION REPORT
// -----------------------------------------------------

function renderNutritionReport(report) {
  const { totals } = report;

  $("totalCalories").textContent =
    formatNumber(totals.calories);

  $("totalProtein").textContent =
    formatNumber(totals.protein);

  $("totalCarbs").textContent =
    formatNumber(totals.carbs);

  $("totalFat").textContent =
    formatNumber(totals.fat);

  $("totalFibre").textContent =
    formatNumber(totals.fibre);

  $("totalSugar").textContent =
    formatNumber(totals.sugar);

  renderNutrientTable(report);
  renderFoodBreakdown(report);
}

// -----------------------------------------------------
// DETAILED NUTRIENT TABLE
// -----------------------------------------------------

function renderNutrientTable(report) {
  nutrientTableBody.replaceChildren();

  nutrientDefinitions.forEach(definition => {
    const row = document.createElement("tr");

    const name = document.createElement("td");
    name.textContent = definition.name;

    const amount = document.createElement("td");

    const value = report.totals[definition.key];

    amount.textContent = value === 0 &&
      report.incomplete[definition.key]
        ? "Partially available"
        : formatNumber(value);

    if (report.incomplete[definition.key]) {
      amount.textContent += " *";
    }

    const unit = document.createElement("td");
    unit.textContent = definition.unit;

    row.append(name, amount, unit);

    nutrientTableBody.appendChild(row);
  });

  const note = document.createElement("tr");
  const cell = document.createElement("td");

  cell.colSpan = 3;
  cell.textContent =
    "* Some selected foods do not have data for this nutrient. The displayed total includes only known values.";

  cell.style.fontSize = "11px";
  cell.style.color = "var(--muted)";

  note.appendChild(cell);
  nutrientTableBody.appendChild(note);
}

// -----------------------------------------------------
// FOOD-WISE BREAKDOWN
// -----------------------------------------------------

function renderFoodBreakdown(report) {
  foodBreakdown.replaceChildren();

  report.items.forEach(item => {
    const block = document.createElement("div");
    block.className = "breakdown-item";

    const heading = document.createElement("h4");

    heading.textContent =
      `${item.food.name} — ${formatNumber(item.quantity)} g`;

    const details = document.createElement("p");

    const n = item.nutrition;

    details.textContent =
      `Calories: ${formatNumber(n.calories)} kcal | ` +
      `Protein: ${formatNumber(n.protein)} g | ` +
      `Carbs: ${formatNumber(n.carbs)} g | ` +
      `Fat: ${formatNumber(n.fat)} g | ` +
      `Fibre: ${formatNumber(n.fibre)} g`;

    block.append(heading, details);
    foodBreakdown.appendChild(block);
  });
}

// -----------------------------------------------------
// DOWNLOAD REPORT
// -----------------------------------------------------

function downloadReport() {
  if (!lastReport) {
    alert("Please calculate nutrition first.");
    return;
  }

  const report = lastReport;

  const lines = [
    "BIDYUT NUTRIENT EXPLORER",
    "Nutrition Report",
    "Created by Bidyut Kalita",
    "",
    "SELECTED FOODS"
  ];

  report.items.forEach(item => {
    lines.push(
      `${item.food.name}: ${item.quantity} g`
    );
  });

  lines.push("");
  lines.push("TOTAL NUTRITION");

  nutrientDefinitions.forEach(definition => {
    const value = formatNumber(
      report.totals[definition.key]
    );

    const incomplete =
      report.incomplete[definition.key]
        ? " (incomplete data)"
        : "";

    lines.push(
      `${definition.name}: ${value} ${definition.unit}${incomplete}`
    );
  });

  lines.push("");
  lines.push(
    "Note: Values are approximate and based on the available food database."
  );

  lines.push(
    "This report is for general educational purposes only."
  );

  const blob = new Blob(
    [lines.join("\n")],
    { type: "text/plain;charset=utf-8" }
  );

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "bidyut-nutrition-report.txt";

  document.body.appendChild(link);
  link.click();
  link.remove();

  URL.revokeObjectURL(url);
}

// -----------------------------------------------------
// CLEAR SELECTED FOODS
// -----------------------------------------------------

function clearAllFoods() {
  if (!selectedFoods.length) return;

  selectedFoods = [];

  renderSelectedFoods();
  invalidateReport();
}

// -----------------------------------------------------
// CATEGORY FILTERS
// -----------------------------------------------------

document.querySelectorAll(".category-btn").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".category-btn")
      .forEach(item => item.classList.remove("active"));

    button.classList.add("active");

    activeCategory = button.dataset.category;

    foodSearch.value = "";
    suggestions.style.display = "none";

    renderFoodResults();
  });
});

// -----------------------------------------------------
// SEARCH EVENTS
// -----------------------------------------------------

foodSearch.addEventListener("input", () => {
  activeCategory = "All";

  document.querySelectorAll(".category-btn")
    .forEach(item => item.classList.remove("active"));

  document.querySelector(
    '.category-btn[data-category="All"]'
  ).classList.add("active");

  renderSuggestions();
  renderFoodResults();
});

searchBtn.addEventListener("click", () => {
  const query = foodSearch.value.trim();

  if (!query) {
    renderFoodResults();
    return;
  }

  // Support comma-separated exact food names.
  const names = query.split(",")
    .map(name => name.trim())
    .filter(Boolean);

  if (names.length > 1) {
    let added = 0;

    names.forEach(name => {
      const food = findFoodByName(name);

      if (food) {
        addFood(food.id);
        added++;
      }
    });

    if (added > 0) {
      foodSearch.value = "";
      suggestions.style.display = "none";
      renderFoodResults();
      alert(`${added} food item(s) added.`);
      return;
    }
  }

  renderFoodResults();
});

foodSearch.addEventListener("keydown", event => {
  if (event.key === "Enter") {
    event.preventDefault();
    searchBtn.click();
  }
});

document.addEventListener("click", event => {
  if (
    !suggestions.contains(event.target) &&
    event.target !== foodSearch
  ) {
    suggestions.style.display = "none";
  }
});

// -----------------------------------------------------
// MAIN BUTTON EVENTS
// -----------------------------------------------------

calculateBtn.addEventListener("click", calculateNutrition);

clearAllBtn.addEventListener("click", clearAllFoods);

downloadBtn.addEventListener("click", downloadReport);

// -----------------------------------------------------
// DARK / LIGHT THEME
// -----------------------------------------------------

function applyTheme(theme) {
  document.body.classList.toggle(
    "dark",
    theme === "dark"
  );

  themeToggle.textContent =
    theme === "dark" ? "☀️" : "🌙";

  themeToggle.setAttribute(
    "aria-label",
    theme === "dark"
      ? "Switch to light mode"
      : "Switch to dark mode"
  );

  try {
    localStorage.setItem("bidyut-nutrition-theme", theme);
  } catch (error) {
    console.warn("Theme preference could not be saved.");
  }
}

themeToggle.addEventListener("click", () => {
  const isDark =
    document.body.classList.contains("dark");

  applyTheme(isDark ? "light" : "dark");
});

try {
  const savedTheme = localStorage.getItem(
    "bidyut-nutrition-theme"
  );

  applyTheme(savedTheme === "dark" ? "dark" : "light");
} catch (error) {
  applyTheme("light");
}

// -----------------------------------------------------
// LANGUAGE PLACEHOLDER
// Full translations will be added in a later step.
// -----------------------------------------------------

languageSelect.addEventListener("change", () => {
  alert(
    "Assamese and Hindi translations will be added in a later development step."
  );

  languageSelect.value = "en";
});

// -----------------------------------------------------
// FOOTER YEAR
// -----------------------------------------------------

$("currentYear").textContent = new Date().getFullYear();

// -----------------------------------------------------
// START APPLICATION
// -----------------------------------------------------

loadFoodDatabase();
