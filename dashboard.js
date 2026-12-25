
const SUPABASE_URL =
    "https://ijjwztisuyavzcaotats.supabase.co";

const SUPABASE_PUBLISHABLE_KEY =
    "sb_publishable_E2wn0QhCJEKI7GYc3pDTKA_SmrPaM3p";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);


// LOAD LOGGED-IN USER

async function loadDashboardUser() {

    try {

        const {
            data: { user },
            error
        } = await supabaseClient.auth.getUser();

        if (error || !user) {

            window.location.href = "index.html";
            return;

        }

        const name =
            user.user_metadata?.full_name || "Student";

        const userNameElement =
            document.getElementById("userName");

        const avatarElement =
            document.querySelector(".user-avatar");

        if (userNameElement) {

            userNameElement.textContent = name;

        }

        if (avatarElement) {

            avatarElement.textContent =
                name.charAt(0).toUpperCase();

        }

    } catch (error) {

        console.error("Dashboard error:", error);

    }

}


// DASHBOARD BUTTON NAVIGATION

function openFeature(feature) {

    const selectedFeature =
        String(feature).trim().toLowerCase();

    if (selectedFeature === "mock interview") {

        window.location.href = "mock.html";
        return;

    }

    if (selectedFeature === "ai assistant") {

        alert("AI Assistant will be available soon.");
        return;

    }

    if (selectedFeature === "interview") {

        alert("Interview will be available soon.");
        return;

    }

}


// CONNECT HTML BUTTONS

window.openFeature = openFeature;


// START DASHBOARD

loadDashboardUser();
