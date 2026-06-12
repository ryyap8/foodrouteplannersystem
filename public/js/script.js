const container = document.getElementById("foodContainer");
const count = document.getElementById("foodCount");
const searchInput = document.getElementById("searchInput");
const cuisineFilter = document.getElementById("cuisineFilter");
const categoryFilter = document.getElementById("categoryFilter");
const priceFilter = document.getElementById("priceFilter");
const resetBtn = document.getElementById("resetFilters");

let foods = [];

function displayFoods(data) {

    // Clear previous cards
    container.innerHTML = "";

    // Update food count
    count.innerText = `Found ${data.length} foods`;

    // Loop through foods
    data.forEach(food => {

        container.innerHTML += `

            <div class="card" onclick="goToDetails('${food._id}')">

            <div class="card">

                <!-- Food Image -->
                <img src="${food.image}" alt="${food.name}">

                <!-- Card Content -->
                <div class="card-content">

                    <!-- Title & Price -->
                    <div class="title-row">
                        <h2>${food.name}</h2>
                        <p class="price">${food.priceRange}</p>
                    </div>

                    <!-- Rating -->
                    <div class="rating">
                        <i class="fa-solid fa-star"></i> ${food.averageRating.toFixed(1)}
                        (${food.totalRatings})
                    </div>

                    <!-- Description -->
                    <p class="description">
                        ${food.description}
                    </p>

                    <div class="info-row">
                        <!-- Location -->
                        <div class="location">
                            <i class="fa-solid fa-location-dot"></i> ${food.location}
                        </div>

                        <!-- Cuisine Tag -->
                        <div class="tag ${food.cuisine.toLowerCase().trim()}">
                            ${food.cuisine}
                        </div>
                    </div>

                </div>

            </div>
            
        </div>
        `;
    });
}

fetch("/foods")
    .then(res => res.json())
    .then(data => {
        foods = data;
        displayFoods(foods);
    })
    .catch(err => {
        console.error("Error loading foods:", err);
    });

// Filter foods
function filterFoods() {

    const keyword = searchInput.value.toLowerCase().trim();
    const selectedCuisine = cuisineFilter.value;
    const selectedCategory = categoryFilter.value;
    const selectedPrice = priceFilter.value;

    const filtered = foods.filter(food => {

        // Search
        const searchMatch =
            keyword === "" ||
            food.name.toLowerCase().includes(keyword) ||
            food.description.toLowerCase().includes(keyword) ||
            food.location.toLowerCase().includes(keyword)||
            food.fullAddress.toLowerCase().includes(keyword);

        // Cuisine
        const cuisineMatch =
            selectedCuisine === "" ||
            food.cuisine === selectedCuisine;

        // Category
        const categoryMatch =
            selectedCategory === "" ||
            food.category.toLowerCase().trim() === selectedCategory.toLowerCase().trim();

        // Price
        const priceMatch =
            selectedPrice === "" ||
            food.priceRange === selectedPrice;

        return searchMatch && cuisineMatch && categoryMatch && priceMatch;
    });

    displayFoods(filtered);
}

resetBtn.addEventListener("click", () => {
    searchInput.value = "";
    cuisineFilter.value = "";
    categoryFilter.value = "";
    priceFilter.value = "";

    filterFoods(); // refresh food list
});

function goToDetails(id) {
    window.location.href = `food-details.html?id=${id}`;
}

searchInput.addEventListener("input", filterFoods);
cuisineFilter.addEventListener("change", filterFoods);
categoryFilter.addEventListener("change", filterFoods);
priceFilter.addEventListener("change", filterFoods);