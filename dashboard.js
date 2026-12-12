// SUPABASE CONNECTION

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

            window.location.href = "hero/index.html";
            return;

        }

        const name =
            user.user_metadata?.full_name || "Student";

        document.getElementById("userName").textContent = name;

        document.querySelector(".user-avatar").textContent =
            name.charAt(0).toUpperCase();

    } catch (error) {

        console.error("Dashboard error:", error);

    }

}


// DASHBOARD NAVIGATION

function openFeature(feature) {

    if (feature === "Mock Interview") {

        window.location.href = "mock.html";
        return;

    }

    if (feature === "AI Assistant") {

        alert("AI Assistant will be available soon.");
        return;

    }

    if (feature === "Interview") {

        alert("Interview will be available soon.");
        return;

    }

}


// MAKE FUNCTION AVAILABLE TO HTML

window.openFeature = openFeature;


// START DASHBOARD

loadDashboardUser();