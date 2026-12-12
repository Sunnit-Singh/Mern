
// Get HTML elements

const userForm = document.getElementById("userForm");

const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const ageInput = document.getElementById("age");
const cityInput = document.getElementById("city");

const submitBtn = document.getElementById("submitBtn");
const cancelBtn = document.getElementById("cancelBtn");

const userTableBody = document.getElementById("userTableBody");
const emptyMessage = document.getElementById("emptyMessage");
const message = document.getElementById("message");


// Get users from LocalStorage

let users = JSON.parse(localStorage.getItem("users")) || [];

let editingUserId = null;


// Save users in LocalStorage

function saveUsers() {
    localStorage.setItem("users", JSON.stringify(users));
}


// Show message

function showMessage(text, type) {
    message.textContent = text;
    message.className = type;
}


// Clear validation errors

function clearErrors() {
    document.getElementById("nameError").textContent = "";
    document.getElementById("emailError").textContent = "";
    document.getElementById("ageError").textContent = "";
    document.getElementById("cityError").textContent = "";
}


// Form validation

function validateForm() {

    clearErrors();

    let isValid = true;

    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    const age = ageInput.value.trim();
    const city = cityInput.value.trim();


    // Name validation

    if (name.length < 3) {
        document.getElementById("nameError").textContent =
            "Name must contain at least 3 characters.";

        isValid = false;
    }


    // Email validation

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (email === "") {

        document.getElementById("emailError").textContent =
            "Email is required.";

        isValid = false;

    } else if (!emailPattern.test(email)) {

        document.getElementById("emailError").textContent =
            "Enter a valid email address.";

        isValid = false;

    } else {

        const emailExists = users.some(function(user) {

            return user.email.toLowerCase() === email.toLowerCase()
                && user.id !== editingUserId;

        });

        if (emailExists) {

            document.getElementById("emailError").textContent =
                "This email is already used.";

            isValid = false;
        }
    }


    // Age validation

    const ageNumber = Number(age);

    if (age === "") {

        document.getElementById("ageError").textContent =
            "Age is required.";

        isValid = false;

    } else if (!Number.isInteger(ageNumber) ||
               ageNumber < 18 || ageNumber > 60) {

        document.getElementById("ageError").textContent =
            "Age must be between 18 and 60.";

        isValid = false;
    }


    // City validation

    if (city.length < 2) {

        document.getElementById("cityError").textContent =
            "City must contain at least 2 characters.";

        isValid = false;
    }

    return isValid;
}


// Display users in table

function displayUsers() {

    userTableBody.innerHTML = "";

    users.forEach(function(user) {

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${user.id}</td>
            <td>${escapeHTML(user.name)}</td>
            <td>${escapeHTML(user.email)}</td>
            <td>${user.age}</td>
            <td>${escapeHTML(user.city)}</td>
            <td>
                <button class="edit-btn" data-id="${user.id}">
                    Edit
                </button>

                <button class="delete-btn" data-id="${user.id}">
                    Delete
                </button>
            </td>
        `;

        userTableBody.appendChild(row);

    });

    emptyMessage.hidden = users.length !== 0;
}


// Prevent HTML injection from user input

function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, function(character) {

        const characters = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return characters[character];

    });
}


// Reset form

function resetForm() {

    userForm.reset();

    clearErrors();

    editingUserId = null;

    submitBtn.textContent = "Add User";

    cancelBtn.hidden = true;
}


// Create and Update User

userForm.addEventListener("submit", function(event) {

    event.preventDefault();

    if (!validateForm()) {

        showMessage("Please correct the errors.", "failure");

        return;
    }

    const userData = {

        name: nameInput.value.trim(),

        email: emailInput.value.trim(),

        age: Number(ageInput.value.trim()),

        city: cityInput.value.trim()

    };


    // Create User

    if (editingUserId === null) {

        const newUser = {

            id: Date.now(),

            ...userData

        };

        users.push(newUser);

        showMessage("User added successfully!", "success");

    }


    // Update User

    else {

        const user = users.find(function(item) {

            return item.id === editingUserId;

        });

        if (user) {

            user.name = userData.name;

            user.email = userData.email;

            user.age = userData.age;

            user.city = userData.city;

            showMessage("User updated successfully!", "success");
        }
    }


    saveUsers();

    displayUsers();

    resetForm();

});


// Edit and Delete User

userTableBody.addEventListener("click", function(event) {

    const userId = Number(event.target.dataset.id);


    // Edit User

    if (event.target.classList.contains("edit-btn")) {

        const selectedUser = users.find(function(user) {

            return user.id === userId;

        });

        if (selectedUser) {

            nameInput.value = selectedUser.name;

            emailInput.value = selectedUser.email;

            ageInput.value = selectedUser.age;

            cityInput.value = selectedUser.city;

            editingUserId = selectedUser.id;

            submitBtn.textContent = "Update User";

            cancelBtn.hidden = false;

            clearErrors();

            showMessage("Edit the details and click Update User.", "success");
        }
    }


    // Delete User

    if (event.target.classList.contains("delete-btn")) {

        const confirmDelete = confirm(
            "Are you sure you want to delete this user?"
        );

        if (confirmDelete) {

            users = users.filter(function(user) {

                return user.id !== userId;

            });

            if (editingUserId === userId) {

                resetForm();
            }

            saveUsers();

            displayUsers();

            showMessage("User deleted successfully!", "success");
        }
    }

});


// Cancel Edit

cancelBtn.addEventListener("click", function() {

    resetForm();

    showMessage("Edit cancelled.", "success");

});


// Load users when page opens

displayUsers();
