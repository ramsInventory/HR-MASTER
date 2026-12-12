// ===================================
// SUPABASE CONNECTION
// ===================================

const SUPABASE_URL =
    "https://ijjwztisuyavzcaotats.supabase.co";

const SUPABASE_PUBLISHABLE_KEY =
    "sb_publishable_E2wn0QhCJEKI7GYc3pDTKA_SmrPaM3p";


const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);


// ===================================
// LOAD LOGGED-IN USER
// ===================================

async function loadDashboardUser() {

    try {

        const {
            data: { user },
            error
        } = await supabaseClient.auth.getUser();


        // USER SESSION CHECK

        if (error || !user) {

            // Root dashboard.html → root index.html

            window.location.href = "index.html";

            return;

        }


        // USER NAME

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


// ===================================
// DASHBOARD BUTTON NAVIGATION
// ===================================

function openFeature(feature) {

    const selectedFeature =
        String(feature).trim().toLowerCase();


    // MOCK INTERVIEW → CATEGORY PAGE

    if (selectedFeature === "mock interview") {

        window.location.href = "mock.html";

        return;

    }


    // AI ASSISTANT

    if (selectedFeature === "ai assistant") {

        alert(
            "AI Assistant will be available soon."
        );

        return;

    }


    // INTERVIEW

    if (selectedFeature === "interview") {

        alert(
            "Interview will be available soon."
        );

        return;

    }

}


// ===================================
// CONNECT HTML BUTTON TO JAVASCRIPT
// ===================================

window.openFeature = openFeature;


// ===================================
// START DASHBOARD
// ===================================

loadDashboardUser();