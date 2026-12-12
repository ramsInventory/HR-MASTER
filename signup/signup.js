
const authWrapper = document.getElementById("authWrapper");

// PAGE TRANSITION

function showLoginPage() {
    authWrapper.classList.add("login-active");
    window.scrollTo({ top: 0, behavior: "smooth" });
}

function showSignupPage() {
    authWrapper.classList.remove("login-active");
    window.scrollTo({ top: 0, behavior: "smooth" });
}

document.getElementById("showLogin").addEventListener("click", showLoginPage);
document.getElementById("showSignup").addEventListener("click", showSignupPage);
document.getElementById("mobileLogin").addEventListener("click", showLoginPage);
document.getElementById("mobileSignup").addEventListener("click", showSignupPage);


// HELPERS

const get = (id) => document.getElementById(id);

function showError(id, message) {
    get(id + "Error").textContent = message;
}

function clearError(id) {
    get(id + "Error").textContent = "";
}

function showMessage(id, message, type) {
    const element = get(id);
    element.textContent = message;
    element.className = "form-message " + type;
}

function clearMessage(id) {
    const element = get(id);
    element.textContent = "";
    element.className = "form-message";
}

function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function getTodayString() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function isValidDate(dateString) {
    if (!dateString) return false;

    const date = new Date(dateString + "T00:00:00");

    return !Number.isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === dateString;
}

function getAge(dateString) {
    const dob = new Date(dateString + "T00:00:00");
    const today = new Date();

    let age = today.getFullYear() - dob.getFullYear();

    const birthdayNotReached =
        today.getMonth() < dob.getMonth() ||
        (today.getMonth() === dob.getMonth() &&
         today.getDate() < dob.getDate());

    if (birthdayNotReached) age--;

    return age;
}


// DOB LIMITS

const todayString = getTodayString();

get("dob").max = todayString;
get("loginDob").max = todayString;

const minimumDOB = new Date();
minimumDOB.setFullYear(minimumDOB.getFullYear() - 18);

const minYear = minimumDOB.getFullYear();
const minMonth = String(minimumDOB.getMonth() + 1).padStart(2, "0");
const minDay = String(minimumDOB.getDate()).padStart(2, "0");

get("dob").max = `${minYear}-${minMonth}-${minDay}`;


// CGPA / PERCENTAGE

get("scoreType").addEventListener("change", function () {
    const scoreInput = get("score");
    const scoreLabel = get("scoreLabel");

    clearError("score");
    scoreInput.value = "";

    if (this.value === "CGPA") {
        scoreLabel.textContent = "CGPA (0 - 10) *";
        scoreInput.placeholder = "Enter CGPA";
        scoreInput.min = "0";
        scoreInput.max = "10";
        scoreInput.step = "0.01";
        scoreInput.disabled = false;
    } else if (this.value === "Percentage") {
        scoreLabel.textContent = "Percentage (0 - 100) *";
        scoreInput.placeholder = "Enter percentage";
        scoreInput.min = "0";
        scoreInput.max = "100";
        scoreInput.step = "0.01";
        scoreInput.disabled = false;
    } else {
        scoreLabel.textContent = "Score *";
        scoreInput.placeholder = "Select score type first";
        scoreInput.disabled = true;
    }
});


// SIGNUP VALIDATION

get("signupForm").addEventListener("submit", function (event) {
    event.preventDefault();

    clearMessage("signupMessage");

    const fields = [
        "fullName", "email", "dob", "gender", "city",
        "degree", "department", "college", "graduationYear",
        "studyYear", "scoreType", "score", "password",
        "confirmPassword"
    ];

    fields.forEach(clearError);

    let valid = true;

    // FULL NAME
    const fullName = get("fullName").value.trim();

    if (fullName.length < 3 || !/^[\p{L}\s]+$/u.test(fullName)) {
        showError("fullName", "Enter at least 3 letters. Only letters and spaces allowed.");
        valid = false;
    }

    // EMAIL
    const email = get("email").value.trim().toLowerCase();

    if (!isValidEmail(email)) {
        showError("email", "Enter a valid email address.");
        valid = false;
    }

    // DOB
    const dob = get("dob").value;

    if (!isValidDate(dob)) {
        showError("dob", "Select a valid date of birth.");
        valid = false;
    } else if (dob > todayString) {
        showError("dob", "Future dates are not allowed.");
        valid = false;
    } else if (getAge(dob) < 18) {
        showError("dob", "You must be at least 18 years old.");
        valid = false;
    }

    // GENDER
    if (!get("gender").value) {
        showError("gender", "Please select your gender.");
        valid = false;
    }

    // CITY
    if (get("city").value.trim().length < 2) {
        showError("city", "Enter a valid city.");
        valid = false;
    }

    // DEGREE
    if (get("degree").value.trim().length < 2) {
        showError("degree", "Degree is required.");
        valid = false;
    }

    // DEPARTMENT
    if (get("department").value.trim().length < 2) {
        showError("department", "Department is required.");
        valid = false;
    }

    // COLLEGE
    if (get("college").value.trim().length < 2) {
        showError("college", "College name is required.");
        valid = false;
    }

    // GRADUATION YEAR
    const graduationYear = get("graduationYear").value.trim();
    const currentYear = new Date().getFullYear();

    if (
        !/^\d{4}$/.test(graduationYear) ||
        Number(graduationYear) < 1990 ||
        Number(graduationYear) > currentYear + 1
    ) {
        showError(
            "graduationYear",
            `Enter a year between 1990 and ${currentYear + 1}.`
        );
        valid = false;
    }

    // STUDY YEAR
    if (!get("studyYear").value) {
        showError("studyYear", "Select your current study year.");
        valid = false;
    }

    // SCORE
    const scoreType = get("scoreType").value;
    const scoreValue = get("score").value.trim();
    const score = Number(scoreValue);

    if (!scoreType) {
        showError("scoreType", "Select CGPA or Percentage.");
        valid = false;
    }

    if (scoreValue === "" || !Number.isFinite(score)) {
        showError("score", "Enter your score.");
        valid = false;
    } else if (scoreType === "CGPA" && (score < 0 || score > 10)) {
        showError("score", "CGPA must be between 0 and 10.");
        valid = false;
    } else if (
        scoreType === "Percentage" &&
        (score < 0 || score > 100)
    ) {
        showError("score", "Percentage must be between 0 and 100.");
        valid = false;
    }

    // PASSWORD
    const password = get("password").value;

    const strongPassword =
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9\s])\S{8,}$/;

    if (!strongPassword.test(password)) {
        showError(
            "password",
            "Use 8+ characters with uppercase, lowercase, number and special character."
        );
        valid = false;
    }

    // CONFIRM PASSWORD
    const confirmPassword = get("confirmPassword").value;

    if (confirmPassword !== password) {
        showError("confirmPassword", "Passwords do not match.");
        valid = false;
    }

    // VALIDATION RESULT
    if (!valid) {
        showMessage(
            "signupMessage",
            "Please correct the highlighted fields.",
            "error-message"
        );

        const firstError = document.querySelector(
            ".signup-panel .error:not(:empty)"
        );

        if (firstError) {
            firstError.scrollIntoView({
                behavior: "smooth",
                block: "center"
            });
        }

        return;
    }

    // NORMALIZE INPUTS
    get("fullName").value = fullName;
    get("email").value = email;
    get("city").value = get("city").value.trim();
    get("degree").value = get("degree").value.trim();
    get("department").value = get("department").value.trim();
    get("college").value = get("college").value.trim();

    /*
      FRONTEND VALIDATION ONLY.
      Backend/database registration and duplicate email
      checking will be implemented after database connection.
      Passwords must never be stored in localStorage.
    */

    showMessage(
        "signupMessage",
        "Validation successful! Database is not connected yet.",
        "success"
    );
});


// LOGIN VALIDATION

get("loginForm").addEventListener("submit", function (event) {
    event.preventDefault();

    clearMessage("loginMessage");

    ["loginEmail", "loginDob", "loginPassword"].forEach(clearError);

    const email = get("loginEmail").value.trim().toLowerCase();
    const dob = get("loginDob").value;
    const password = get("loginPassword").value;

    let valid = true;

    if (!isValidEmail(email)) {
        showError("loginEmail", "Enter a valid email address.");
        valid = false;
    }

    if (!isValidDate(dob) || dob > todayString) {
        showError("loginDob", "Enter a valid date of birth.");
        valid = false;
    }

    if (!password) {
        showError("loginPassword", "Password is required.");
        valid = false;
    }

    if (!valid) {
        showMessage(
            "loginMessage",
            "Please correct the highlighted fields.",
            "error-message"
        );
        return;
    }

    get("loginEmail").value = email;

    /*
      Login authentication will be connected to the backend.
      DOB is collected as requested, but is not used as
      a replacement for password authentication.
    */

    showMessage(
        "loginMessage",
        "Input validation successful! Login is not connected yet.",
        "success"
    );
});
