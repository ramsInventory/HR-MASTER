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
// PROJECT BASE PATH
// ===================================

function getProjectBase() {

    const path = window.location.pathname;

    const isDashboardFolder =
        /\/dashboard\/dashboard\.html$/i.test(path);

    return new URL(
        isDashboardFolder ? "../" : "./",
        window.location.href
    );

}


// ===================================
// LOAD LOGGED-IN USER
// ===================================

async function loadDashboardUser() {

    try {

        const {
            data: { user },
            error
        } = await supabaseClient.auth.getUser();


        if (error || !user) {

            window.location.href = new URL(
                "hero/index.html",
                getProjectBase()
            ).href;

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


// ===================================
// DASHBOARD NAVIGATION
// ===================================

function openFeature(feature) {

    const selectedFeature =
        String(feature).trim().toLowerCase();


    if (selectedFeature === "mock interview") {

        const mockInterviewURL = new URL(
            "mock-interview/mock.html",
            getProjectBase()
        );

        window.location.href = mockInterviewURL.href;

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


// Make function available to HTML onclick
window.openFeature = openFeature;


// ===================================
// START DASHBOARD
// ===================================

loadDashboardUser();