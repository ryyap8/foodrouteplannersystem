// REGISTER
const registerForm = document.getElementById("registerForm");

if (registerForm) {
    registerForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const username = document.getElementById("username").value;
        const email = document.getElementById("email").value;
        const password = document.getElementById("password").value;
        const confirmPassword = document.getElementById("confirm-password").value;

        if (password !== confirmPassword) {
            alert("Password not match");
            return;
        }

        try {
            const response = await fetch("/auth/register", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    username,
                    email,
                    password
                })
            });

            const data = await response.json();

            if (data.success) {
                setTimeout(() => {
                    alert(data.message || "Registered successful. Please proceed to login.");
                    window.location.href = "login.html";
                }, 100);

            } else {
                alert(data.message);
            }

        } catch (error) {
            console.error(error);
            alert("Something went wrong during registration");
        }
    });
}


// LOGIN
const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const email = document.getElementById("email").value;
        const password = document.getElementById("password").value;

        try {
            const response = await fetch("/auth/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    email,
                    password
                })
            });

            const data = await response.json();

            if (data.success) {
                setTimeout(() => {
                    alert(data.message || "Login successful");
                    window.location.href = "index.html";
                }, 100);

            } else {
                alert(data.message);
            }

        } catch (error) {
            console.error(error);
            alert("Something went wrong during login");
        }
    });
}