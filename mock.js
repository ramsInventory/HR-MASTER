
/* =========================================
   HR MASTER - MOCK INTERVIEW NAVIGATION
   Same-page ATS navigation
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    // PAGE ELEMENTS
    const mockHomeView = document.getElementById("mockHomeView");
    const atsView = document.getElementById("atsView");

    // BUTTONS
    const startAtsBtn = document.getElementById("startAtsBtn");
    const sidebarAtsBtn = document.getElementById("sidebarAtsBtn");
    const backToMockBtn = document.getElementById("backToMockBtn");

    const historyBtn = document.getElementById("historyBtn");
    const historyBackBtn = document.getElementById("historyBackBtn");

    // ATS CONTENT
    const atsWorkspace = document.getElementById("atsWorkspace");
    const historyPanel = document.getElementById("historyPanel");

    // Check required elements
    const requiredElements = {
        mockHomeView,
        atsView,
        startAtsBtn,
        sidebarAtsBtn,
        backToMockBtn,
        historyBtn,
        historyBackBtn,
        atsWorkspace,
        historyPanel
    };

    const missingElements = Object.entries(requiredElements)
        .filter(([, element]) => !element)
        .map(([name]) => name);

    if (missingElements.length > 0) {
        console.error(
            "HR MASTER navigation: Missing HTML elements:",
            missingElements
        );
        return;
    }


    /* =====================================
       SHOW MOCK INTERVIEW HOME
    ===================================== */

    function showMockHome() {

        mockHomeView.classList.remove("hidden");
        atsView.classList.add("hidden");

        atsWorkspace.classList.remove("hidden");
        historyPanel.classList.add("hidden");

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    }


    /* =====================================
       SHOW ATS SCANNER
    ===================================== */

    function showAtsScanner() {

        mockHomeView.classList.add("hidden");
        atsView.classList.remove("hidden");

        atsWorkspace.classList.remove("hidden");
        historyPanel.classList.add("hidden");

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    }


    /* =====================================
       SHOW ATS HISTORY
    ===================================== */

    function showHistory() {

        mockHomeView.classList.add("hidden");
        atsView.classList.remove("hidden");

        atsWorkspace.classList.add("hidden");
        historyPanel.classList.remove("hidden");

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

        // Tell ats.js to retrieve the logged-in user's history.
        window.dispatchEvent(
            new CustomEvent("ats:history-open")
        );

    }


    /* =====================================
       START ATS TEST BUTTON
    ===================================== */

    startAtsBtn.addEventListener("click", showAtsScanner);


    /* =====================================
       SIDEBAR ATS BUTTON
    ===================================== */

    sidebarAtsBtn.addEventListener("click", showAtsScanner);


    /* =====================================
       BACK TO MOCK INTERVIEW
    ===================================== */

    backToMockBtn.addEventListener("click", showMockHome);


    /* =====================================
       HISTORY BUTTON
    ===================================== */

    historyBtn.addEventListener("click", showHistory);


    /* =====================================
       BACK FROM HISTORY
    ===================================== */

    historyBackBtn.addEventListener("click", showAtsScanner);


    /* =====================================
       INITIAL PAGE
    ===================================== */

    showMockHome();

});
