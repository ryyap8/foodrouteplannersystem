async function loadFavourites() {

    try {

        const response = await fetch("/favourites");
        const favourites = await response.json();

        const container =
            document.getElementById("favouriteContainer");

        container.innerHTML = "";

        if (favourites.length === 0) {

            container.innerHTML = `
                <div class="empty-fav-box">

                    <h2>No favourite foods yet</h2>

                    <p>Start exploring and add your favourite foods</p>

                    <a href="index.html" class="discover-btn">
                        Discover Food
                    </a>

                </div>
            `;

            return;
        }

        favourites.forEach(item => {

            const food = item.foodId;

            container.innerHTML += `
                <a href="food-details.html?id=${food._id}" class="food-card-link">

                <div class="card">

                    <img src="${food.image}" alt="${food.name}">

                    <div class="card-content">

                        <div class="title-row">
                            <h2>${food.name}</h2>
                            <p class="price">${food.priceRange}</p>
                        </div>

                        <div class="rating">
                            <i class="fa-solid fa-star"></i>
                            ${food.averageRating.toFixed(1)}
                            (${food.totalRatings})
                        </div>

                        <p class="description">
                            ${food.description}
                        </p>

                        <div class="info-row">

                            <div class="location">
                                <i class="fa-solid fa-location-dot"></i>
                                ${food.location}
                            </div>

                            <div class="tag ${food.cuisine.toLowerCase().trim()}">
                                ${food.cuisine}
                            </div>

                        </div>

                    </div>

                </div>
            `;
        });

    } catch (err) {
        console.error(err);
    }

}

loadFavourites();