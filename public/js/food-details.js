const params = new URLSearchParams(window.location.search);
const foodId = params.get("id");
const stars = document.querySelectorAll("#starRating i");
let selectedRating = 0;
const reviewBtn = document.querySelector(".submit-review-btn");
const textarea = document.querySelector("textarea");

// Check user logged in before give ratings and review
fetch("/auth/currentUser")
    .then(res => res.json())
    .then(data => {

        const reviewBox = document.querySelector(".review-box");

        if (!data.loggedIn) {

            reviewBox.innerHTML = `
                <h3 class="login-message">
                    Please login first to write a review
                </h3>

                <div class="login-btn-container">
                    <a href="login.html" class="login-btn">
                        Go to Login
                    </a>
                </div>
            `;

            // Disable stars and button
            document.getElementById("starRating").style.pointerEvents = "none";
            reviewBtn.disabled = true;

        }

    });


// Load food details
fetch(`/foods/${foodId}`)
    .then(res => res.json())
    .then(food => {

        if (!food) {
            document.body.innerHTML = "<h2>Food not found</h2>";
            return;
        }

        document.getElementById("foodImage").src = food.image;
        document.getElementById("foodName").innerText = food.name;

        const avgRating = parseFloat(food.averageRating || 0);
        const totalRatings = food.totalRatings || 0;

        document.getElementById("foodRating").innerText = avgRating.toFixed(1);
        document.getElementById("foodTotalRatings").innerText = totalRatings;

        document.getElementById("foodPrice").innerText = food.priceRange;
        document.getElementById("foodAddress").innerText = food.fullAddress;
        document.getElementById("foodOpeningHours").textContent = food.openingHours;
        document.getElementById("foodGoogleMapsLink").href = food.googleMapsLink;

        const cuisineEl = document.getElementById("foodCuisine");
        cuisineEl.innerText = food.cuisine;
        cuisineEl.className = `tag ${food.cuisine.toLowerCase().trim()}`;

        const categoryEl = document.getElementById("foodCategory");
        categoryEl.innerText = food.category;
        categoryEl.className = `tag ${food.category.toLowerCase().trim()}`;

        document.getElementById("foodDescription").innerText = food.description;
        document.getElementById("foodCulturalInfo").innerText = food.culturalInfo;

        loadReviews();
        updateFoodRating();

    })
    .catch(err => {
        console.error(err);
        document.body.innerHTML = "<h2>Error loading food</h2>";
    });


// Culture toggle
const cultureBtn = document.getElementById("cultureBtn");
const cultureBox = document.getElementById("cultureBox");

cultureBtn.addEventListener("click", () => {

    if (cultureBox.style.display === "block") {
        cultureBox.style.display = "none";
        cultureBtn.innerHTML = `<i class="fa-solid fa-circle-info"></i> View Cultural Information`;
    } else {
        cultureBox.style.display = "block";
        cultureBtn.innerHTML = `<i class="fa-solid fa-circle-info"></i> Hide Cultural Information`;
    }
});


// Star ratings UI
stars.forEach(star => {

    star.addEventListener("mouseover", () => {
        highlight(star.dataset.value);
    });

    star.addEventListener("click", () => {
        selectedRating = star.dataset.value;
        highlight(selectedRating);
    });

});

document.getElementById("starRating").addEventListener("mouseleave", () => {
    highlight(selectedRating);
});

function highlight(rating) {

    stars.forEach(star => {
        const value = star.dataset.value;

        star.classList.remove("hover");

        if (value <= rating) {
            star.classList.add("selected");
        } else {
            star.classList.remove("selected");
        }
    });
}

stars.forEach(star => {
    star.addEventListener("mouseover", () => {
        const value = star.dataset.value;

        stars.forEach(s => {
            if (s.dataset.value <= value) {
                s.classList.add("hover");
            } else {
                s.classList.remove("hover");
            }
        });
    });
});


// Submit review
reviewBtn.addEventListener("click", async () => {

    const comment = textarea.value;

    if (!selectedRating || !comment) {
        alert("Please give rating and write a review");
        return;
    }

    const data = {
        foodId,
        rating: selectedRating,
        comment
    };

    try {

        const res = await fetch("/reviews", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(data)
        });

        const result = await res.json();

        textarea.value = "";
        selectedRating = 0;
        highlight(0); //reset stars UI

        loadReviews();
        updateFoodRating();

        setTimeout(() => {
            alert(result.message);
        }, 100);

    } catch (err) {
        console.error(err);
    }

});


// Load reviews
async function loadReviews() {

    const res = await fetch(`/reviews/${foodId}`);
    const data = await res.json();
    const reviews = Array.isArray(data) ? data : [];

    reviews.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    const container = document.getElementById("reviewList");
    container.innerHTML = "";

    let reviewText = "";

    if (reviews.length === 0) {
        reviewText = "No reviews yet";
    } else if (reviews.length === 1) {
        reviewText = "1 review has been posted";
    } else {
        reviewText = `${reviews.length} reviews have been posted`;
    }

    container.innerHTML = `
        <h3 class="review-count">${reviewText}</h3>
    `;

    reviews.forEach(r => {

        container.innerHTML += `
            <div class="review-card">
                <div class="review-header">
                    <h4>${r.userId.username}</h4>
                    <span class="review-date">
                        ${new Date(r.createdAt).toLocaleString([], {
                        day: 'numeric',
                        month: 'numeric',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                        hour12: true
                    }).replace(',', ' •')}
                    </span>
                </div>

                <div class="review-rating">
                    ${renderStars(parseFloat(r.rating))}
                </div>

                <p class="review-comment">
                    ${r.comment}
                </p>
            </div>
        `;
    });
}


// Convert numeric rating (1–5) into star icons for display in the UI
function renderStars(rating) {
    let stars = "";

    for (let i = 1; i <= 5; i++) {
        if (i <= Math.floor(rating)) {
            stars += `<i class="fa-solid fa-star"></i>`;
        } else {
            stars += `<i class="fa-regular fa-star"></i>`;
        }
    }

    return stars;
}


// Update food ratings at top content
async function updateFoodRating() {
    const res = await fetch(`/foods/${foodId}`);
    const food = await res.json();

    document.getElementById("foodRating").innerText =
        parseFloat(food.averageRating || 0).toFixed(1);

    document.getElementById("foodTotalRatings").innerText =
        food.totalRatings || 0;
}


// Check user is logged in before allowing favourite action
document.addEventListener("DOMContentLoaded", () => {

    const favouriteBtn = document.getElementById("favouriteBtn");

    if (!favouriteBtn) return;

    favouriteBtn.addEventListener("click", async () => {

        const sessionRes = await fetch("/auth/currentUser");
        const sessionData = await sessionRes.json();

        if (!sessionData.loggedIn) {
            alert("Please login first");
            return;
        }

        const isFavourite = favouriteBtn.classList.contains("active");

        if (!isFavourite) {

            const res = await fetch(`/favourites/${foodId}`, {
                method: "POST"
            });

            const data = await res.json();

            if (data.success) {

            favouriteBtn.classList.add("active");
            favouriteBtn.classList.remove("fa-regular");
            favouriteBtn.classList.add("fa-solid");
            
            alert("Added to favourites");

            setTimeout(() => {
                window.location.href = "/favourite.html";
            }, 100);

            }

        } else {

            const res = await fetch(`/favourites/${foodId}`, {
                method: "DELETE"
            });

            const data = await res.json();

            if (data.success) {
            
            // Update UI to show inactive favourite state
            favouriteBtn.classList.remove("active");
            favouriteBtn.classList.remove("fa-solid");
            favouriteBtn.classList.add("fa-regular");
        
            alert("Removed from favourites");

            setTimeout(() => {
                window.location.href = "/favourite.html";
            }, 100);

            }
        }

    });

    // Check whether current food item is already in user's favourites
    async function checkFavouriteStatus() {

        const res = await fetch(`/favourites/check/${foodId}`);
        const data = await res.json();

        if (data.isFavourite) {

            // Set button as active (filled icon)
            favouriteBtn.classList.add("active");
            favouriteBtn.classList.remove("fa-regular");
            favouriteBtn.classList.add("fa-solid");

        } else {

            // Set button as inactive (empty icon)
            favouriteBtn.classList.remove("active");
            favouriteBtn.classList.add("fa-regular");
            favouriteBtn.classList.remove("fa-solid");
        }
    }

    checkFavouriteStatus();

});