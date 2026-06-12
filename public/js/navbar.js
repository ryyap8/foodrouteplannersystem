async function loadNavbar() {
    try {
        const response = await fetch("/auth/currentUser");
        const data = await response.json();

        const navCenter = document.getElementById("navCenter");
        const navRight = document.getElementById("navRight");

        if (data.loggedIn) {

            // Logged in navbar

            navCenter.innerHTML = `
                <a href="index.html">
                    <i class="fa-solid fa-bowl-food"></i>
                    Discover Foods
                </a>

                <a href="favourite.html">
                    <i class="fa-solid fa-heart"></i>
                    Favourites
                </a>

                <a href="routes.html">
                    <i class="fa-solid fa-route"></i>
                    Routes
                </a>

                <a href="analytics.html">
                    <i class="fa-solid fa-chart-line"></i>
                    Analytics
                </a>
            `;

            navRight.innerHTML = `
                <a href="profile.html" class="profile-link">
                    <i class="fa-solid fa-user user-icon"></i>
                    ${data.username}
                </a>

                <button id="logoutBtn">
                    Logout
                </button>
            `;

            // Logout event
            document.getElementById("logoutBtn").addEventListener("click", async () => {

                const res = await fetch("/auth/logout");
                const data = await res.json();

                if (data.success) {

                    setTimeout(() => {
                        alert(data.message || "Logout successful");
                        window.location.href = "index.html";
                    }, 100);

                } else {
                    alert("Logout failed");
                }

            });

        } else {

            // Not logged in navbar

            navCenter.innerHTML = `
                <a href="index.html">
                    <i class="fa-solid fa-bowl-food"></i>
                    Discover Foods
                </a>

                <a href="analytics.html">
                    <i class="fa-solid fa-chart-line"></i>
                    Analytics
                </a>
            `;

            navRight.innerHTML = `
                <a href="login.html">Login</a>
                <button onclick="window.location.href='register.html'">
                    Register
                </button>
            `;
        }

    } catch (error) {
        console.error("Navbar error:", error);
    }
}

// Run function
loadNavbar();

window.addEventListener("userUpdated", () => {
    loadNavbar();
});