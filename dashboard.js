
// SUPABASE CONNECTION

const SUPABASE_URL = "https://ijjwztisuyavzcaotats.supabase.co";

const SUPABASE_PUBLISHABLE_KEY =
    "sb_publishable_E2wn0QhCJEKI7GYc3pDTKA_SmrPaM3p";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);


// LOAD LOGGED-IN USER

async function loadDashboardUser() {

    try {

        const { data: { user }, error } =
            await supabaseClient.auth.getUser();

        // CHECK LOGIN SESSION

        if (error || !user) {

            window.location.href = "../hero/index.html";
            return;

        }

        // GET USER NAME

        const name = user.user_metadata?.full_name || "Student";

        document.getElementById("userName").textContent = name;

        // UPDATE AVATAR

        document.querySelector(".user-avatar").textContent =
            name.charAt(0).toUpperCase();

    } catch (error) {

        console.error("Dashboard error:", error);

    }

}


// RUN DASHBOARD

loadDashboardUser();


// DASHBOARD OPTIONS

function openFeature(feature) {

    alert(feature + " will be available soon.");

}
function openFeature(feature) {
    if (feature === "Mock Interview") {
        window.location.href = "../ats/ats.html";
    }
}
