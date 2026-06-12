// Load profile
async function loadProfile() {
    try {
        const response = await fetch("/auth/currentUser");
        const data = await response.json();

        if (!data.loggedIn) {
            window.location.href = "login.html";
            return;
        }

        document.getElementById("username").textContent = data.username;
        document.getElementById("bigUsername").textContent = data.username;

        document.getElementById("email").textContent = data.email;
        document.getElementById("bigEmail").textContent = data.email;

        document.getElementById("bio").textContent =
            data.bio || "No Bio Yet";

    } catch (err) {
        console.error("Profile load error:", err);
    }
}

loadProfile();


// Edit profile
const editBtn = document.querySelector(".edit-btn");

let isEditing = false;

editBtn.addEventListener("click", async () => {

    const usernameSpan = document.getElementById("username");
    const bioSpan = document.getElementById("bio");

    const bigUsername = document.getElementById("bigUsername");

    // Edit mode
    if (!isEditing) {

        const currentUsername = usernameSpan.innerText;

        const currentBio =
            bioSpan.innerText === "No Bio Yet"
                ? ""
                : bioSpan.innerText;

        usernameSpan.innerHTML = `
            <input type="text"
                   id="editUsername"
                   value="${currentUsername}"
                   class="edit-input">
        `;

        bioSpan.innerHTML = `
            <textarea id="editBio"
                class="edit-textarea"
                placeholder="Tell us about yourself...">${currentBio}</textarea>
        `;

        editBtn.innerText = "Save";

        isEditing = true;
    }

    // Save mode
    else {

        const newUsername =
            document.getElementById("editUsername").value;

        const newBio =
            document.getElementById("editBio").value;

        try {

            const response = await fetch("/profile/updateProfile", {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    username: newUsername,
                    bio: newBio
                })
            });

            const data = await response.json();

            if (data.success) {

                usernameSpan.textContent = newUsername;

                bioSpan.textContent =
                    newBio || "No Bio Yet";

                bigUsername.textContent = newUsername;

                editBtn.innerText = "Edit Profile";

                isEditing = false;

                setTimeout(() => {
                    alert("Profile updated!");
                }, 50);

                // Refresh automatically
                window.dispatchEvent(new Event("userUpdated"));

            } else {

                alert(data.message);

            }

        } catch (err) {

            console.error(err);
            alert("Update failed");

        }

    }

});