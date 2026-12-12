
const SUPABASE_URL = "https://ijjwztisuyavzcaotats.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_E2wn0QhCJEKI7GYc3pDTKA_SmrPaM3p";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);

const authWrapper = document.getElementById("authWrapper");
const get = (id) => document.getElementById(id);

// PAGE TRANSITIONS

function showLoginPage() {
    authWrapper.classList.add("login-active");
    window.scrollTo({ top: 0, behavior: "smooth" });
}

function showSignupPage() {
    authWrapper.classList.remove("login-active");
    window.scrollTo({ top: 0, behavior: "smooth" });
}

get("showLogin").addEventListener("click", showLoginPage);
get("showSignup").addEventListener("click", showSignupPage);
get("mobileLogin").addEventListener("click", showLoginPage);
get("mobileSignup").addEventListener("click", showSignupPage);

// HELPERS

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

function setButtonLoading(button, loading, normalText) {
    button.disabled = loading;
    button.textContent = loading ? "Please wait..." : normalText;
}

// DOB LIMITS

const todayString = getTodayString();

get("dob").max = todayString;
get("loginDob").max = todayString;

const minimumDOB = new Date();
minimumDOB.setFullYear(minimumDOB.getFullYear() - 18);

get("dob").max =
    `${minimumDOB.getFullYear()}-${String(minimumDOB.getMonth() + 1).padStart(2, "0")}-${String(minimumDOB.getDate()).padStart(2, "0")}`;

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

function validateSignup() {
    const fields = [
        "fullName", "email", "dob", "gender", "city",
        "degree", "department", "college", "graduationYear",
        "studyYear", "scoreType", "score", "password",
        "confirmPassword"
    ];

    fields.forEach(clearError);

    let valid = true;

    const fullName = get("fullName").value.trim();
    const email = get("email").value.trim().toLowerCase();
    const dob = get("dob").value;
    const gender = get("gender").value;
    const city = get("city").value.trim();
    const degree = get("degree").value.trim();
    const department = get("department").value.trim();
    const college = get("college").value.trim();
    const graduationYear = get("graduationYear").value.trim();
    const studyYear = get("studyYear").value;
    const scoreType = get("scoreType").value;
    const scoreValue = get("score").value.trim();
    const score = Number(scoreValue);
    const password = get("password").value;
    const confirmPassword = get("confirmPassword").value;

    if (fullName.length < 3 || !/^[\p{L}\s]+$/u.test(fullName)) {
        showError("fullName", "Enter at least 3 letters. Only letters and spaces allowed.");
        valid = false;
    }

    if (!isValidEmail(email)) {
        showError("email", "Enter a valid email address.");
        valid = false;
    }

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

    if (!gender) {
        showError("gender", "Please select your gender.");
        valid = false;
    }

    if (city.length < 2) {
        showError("city", "Enter a valid city.");
        valid = false;
    }

    if (degree.length < 2) {
        showError("degree", "Degree is required.");
        valid = false;
    }

    if (department.length < 2) {
        showError("department", "Department is required.");
        valid = false;
    }

    if (college.length < 2) {
        showError("college", "College name is required.");
        valid = false;
    }

    const currentYear = new Date().getFullYear();

    if (
        !/^\d{4}$/.test(graduationYear) ||
        Number(graduationYear) < 1990 ||
        Number(graduationYear) > currentYear + 1
    ) {
        showError("graduationYear", `Enter a year between 1990 and ${currentYear + 1}.`);
        valid = false;
    }

    if (!studyYear) {
        showError("studyYear", "Select your current study year.");
        valid = false;
    }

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
    } else if (scoreType === "Percentage" && (score < 0 || score > 100)) {
        showError("score", "Percentage must be between 0 and 100.");
        valid = false;
    }

    const strongPassword =
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9\s])\S{8,}$/;

    if (!strongPassword.test(password)) {
        showError("password", "Use 8+ characters with uppercase, lowercase, number and special character.");
        valid = false;
    }

    if (confirmPassword !== password) {
        showError("confirmPassword", "Passwords do not match.");
        valid = false;
    }

    return {
        valid,
        data: {
            fullName,
            email,
            dob,
            gender,
            city,
            degree,
            department,
            college,
            graduationYear: Number(graduationYear),
            studyYear,
            scoreType,
            score
        },
        password
    };
}

// SIGNUP WITH SUPABASE

get("signupForm").addEventListener("submit", async function (event) {
    event.preventDefault();

    clearMessage("signupMessage");

    const result = validateSignup();

    if (!result.valid) {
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

    const button = this.querySelector(".submit-btn");
    setButtonLoading(button, true, "Create Account");

    try {
        const { data, error } = await supabaseClient.auth.signUp({
            email: result.data.email,
            password: result.password,
            options: {
                data: {
                    full_name: result.data.fullName,
                    dob: result.data.dob,
                    gender: result.data.gender,
                    city: result.data.city,
                    degree: result.data.degree,
                    department: result.data.department,
                    college: result.data.college,
                    graduation_year: result.data.graduationYear,
                    study_year: result.data.studyYear,
                    score_type: result.data.scoreType,
                    score: result.data.score
                }
            }
        });

        if (error) throw error;

        if (data.session) {
            showMessage(
                "signupMessage",
                "Account created successfully! You can now sign in.",
                "success"
            );
        } else {
            showMessage(
                "signupMessage",
                "Account created! Check your email and confirm your account before signing in.",
                "success"
            );
        }

        get("signupForm").reset();

        get("score").disabled = true;
        get("scoreLabel").textContent = "Score *";

    } catch (error) {
        console.error("Signup error:", error);

        let message = error.message || "Signup failed. Please try again.";

        if (message.toLowerCase().includes("already registered")) {
            message = "This email is already registered. Please sign in.";
        }

        showMessage("signupMessage", message, "error-message");

    } finally {
        setButtonLoading(button, false, "Create Account");
    }
});

// LOGIN WITH SUPABASE

get("loginForm").addEventListener("submit", async function (event) {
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
        showMessage("loginMessage", "Please correct the highlighted fields.", "error-message");
        return;
    }

    const button = this.querySelector(".submit-btn");
    setButtonLoading(button, true, "Sign In");

    try {
        const { data, error } = await supabaseClient.auth.signInWithPassword({
            email,
            password
        });

        if (error) throw error;

        // Verify DOB against the signed-in user's own profile.
        const { data: profile, error: profileError } = await supabaseClient
            .from("profiles")
            .select("dob")
            .eq("id", data.user.id)
            .single();

        if (profileError || !profile) {
            await supabaseClient.auth.signOut();
            throw new Error("Student profile not found. Please contact support.");
        }

        if (profile.dob !== dob) {
            await supabaseClient.auth.signOut();
            showError("loginDob", "Date of birth does not match our records.");
            throw new Error("Login details do not match.");
        }

        window.location.href = "dashboard.html";

    } catch (error) {
        console.error("Login error:", error);

        if (error.message !== "Login details do not match.") {
            showMessage("loginMessage", error.message || "Login failed. Check your details.", "error-message");
        } else {
            showMessage("loginMessage", error.message, "error-message");
        }

    } finally {
        setButtonLoading(button, false, "Sign In");
    }
});
