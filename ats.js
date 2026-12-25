
import * as pdfjsLib from
    "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.mjs";

/* =========================================
   PDF WORKER
========================================= */

pdfjsLib.GlobalWorkerOptions.workerSrc =
    "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.worker.mjs";


/* =========================================
   SUPABASE CONNECTION
========================================= */

const SUPABASE_URL =
    "https://ijjwztisuyavzcaotats.supabase.co";

const SUPABASE_PUBLISHABLE_KEY =
    "sb_publishable_E2wn0QhCJEKI7GYc3pDTKA_SmrPaM3p";

if (!window.supabase) {
    throw new Error("Supabase library could not be loaded.");
}

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);


/* =========================================
   HTML ELEMENTS
========================================= */

const atsView = document.getElementById("atsView");

const modeSection = document.getElementById("modeSection");
const withJDButton = document.getElementById("withJD");
const withoutJDButton = document.getElementById("withoutJD");

const uploadSection = document.getElementById("uploadSection");
const uploadBox = document.getElementById("uploadBox");
const resumeFile = document.getElementById("resumeFile");
const fileInfo = document.getElementById("fileInfo");

const jobDescriptionSection =
    document.getElementById("jobDescriptionSection");

const jobDescription =
    document.getElementById("jobDescription");

const atsForm = document.getElementById("atsForm");
const analyzeBtn = document.getElementById("analyzeBtn");

const statusMessage =
    document.getElementById("statusMessage");

const jarvisStatus =
    document.getElementById("jarvisStatus");

const resultSection =
    document.getElementById("resultSection");

const resetBtn =
    document.getElementById("resetBtn");

const scoreCircle =
    document.getElementById("scoreCircle");

const resultScore =
    document.getElementById("resultScore");

const resultStatus =
    document.getElementById("resultStatus");

const resultTitle =
    document.getElementById("resultTitle");

const resultSummary =
    document.getElementById("resultSummary");

const strengthsList =
    document.getElementById("strengthsList");

const weaknessesList =
    document.getElementById("weaknessesList");

const suggestionsList =
    document.getElementById("suggestionsList");

const historyList =
    document.getElementById("historyList");


/* =========================================
   APPLICATION STATE
========================================= */

let selectedMode = null;
let extractedResumeText = "";
let selectedResumeFile = null;
let currentUser = null;
let isAnalyzing = false;


/* =========================================
   STATUS HELPERS
========================================= */

function setStatus(message, isError = false) {

    statusMessage.textContent = message;

    statusMessage.classList.toggle(
        "error",
        isError
    );

}


function setJarvisStatus(message) {

    jarvisStatus.textContent = message;

}


/* =========================================
   CHECK REQUIRED ELEMENTS
========================================= */

const requiredElements = [
    withJDButton,
    withoutJDButton,
    uploadSection,
    resumeFile,
    atsForm,
    analyzeBtn,
    resultSection,
    resetBtn,
    scoreCircle,
    resultScore,
    resultStatus,
    resultTitle,
    strengthsList,
    weaknessesList,
    suggestionsList,
    historyList
];

if (requiredElements.some(element => !element)) {

    console.error(
        "ATS setup error: One or more HTML elements are missing."
    );

}


/* =========================================
   SELECT ANALYSIS MODE
========================================= */

function selectMode(mode) {

    selectedMode = mode;

    const hasJobDescription = mode === "withJD";

    withJDButton.classList.toggle(
        "selected",
        hasJobDescription
    );

    withoutJDButton.classList.toggle(
        "selected",
        !hasJobDescription
    );

    withJDButton.setAttribute(
        "aria-pressed",
        String(hasJobDescription)
    );

    withoutJDButton.setAttribute(
        "aria-pressed",
        String(!hasJobDescription)
    );

    jobDescriptionSection.classList.toggle(
        "hidden",
        !hasJobDescription
    );

    uploadSection.classList.remove("hidden");

    jobDescription.required = hasJobDescription;

    if (!hasJobDescription) {
        jobDescription.value = "";
    }

    setStatus("");

    setJarvisStatus(
        hasJobDescription
            ? "Job description protocol activated. Upload your resume."
            : "General resume protocol activated. Upload your resume."
    );

    uploadSection.scrollIntoView({
        behavior: "smooth",
        block: "nearest"
    });

}


withJDButton.addEventListener("click", () => {
    selectMode("withJD");
});


withoutJDButton.addEventListener("click", () => {
    selectMode("withoutJD");
});


/* =========================================
   PDF TEXT EXTRACTION
========================================= */

async function extractPDF(file) {

    const buffer = await file.arrayBuffer();

    const pdf = await pdfjsLib.getDocument({
        data: new Uint8Array(buffer)
    }).promise;

    const pagesText = [];

    const pageCount = Math.min(
        pdf.numPages,
        20
    );

    for (
        let pageNumber = 1;
        pageNumber <= pageCount;
        pageNumber++
    ) {

        const page = await pdf.getPage(pageNumber);

        const content = await page.getTextContent();

        const pageText = content.items
            .map(item => item.str || "")
            .join(" ");

        pagesText.push(pageText);

    }

    return pagesText.join("\n");

}


/* =========================================
   DOCX TEXT EXTRACTION
========================================= */

async function extractDOCX(file) {

    if (!window.mammoth) {

        throw new Error(
            "DOCX reader could not be loaded. Refresh the page and try again."
        );

    }

    const buffer = await file.arrayBuffer();

    const result = await window.mammoth.extractRawText({
        arrayBuffer: buffer
    });

    return result.value;

}


/* =========================================
   FILE INFORMATION
========================================= */

function updateFileInfo(message) {

    const textElement =
        fileInfo.querySelector("span:last-child");

    if (textElement) {
        textElement.textContent = message;
    } else {
        fileInfo.textContent = message;
    }

}


/* =========================================
   READ RESUME
========================================= */

async function readResume(file) {

    if (!file) {
        return;
    }

    extractedResumeText = "";
    selectedResumeFile = null;

    resultSection.classList.add("hidden");

    const extension = file.name
        .split(".")
        .pop()
        .toLowerCase();

    if (!["pdf", "docx"].includes(extension)) {

        resumeFile.value = "";

        updateFileInfo(
            "Unsupported file. Please choose PDF or DOCX."
        );

        setStatus(
            "Only PDF and DOCX files are supported.",
            true
        );

        setJarvisStatus("File rejected. Unsupported format.");

        return;

    }

    if (file.size > 5 * 1024 * 1024) {

        resumeFile.value = "";

        updateFileInfo(
            "File exceeds the 5 MB limit."
        );

        setStatus(
            "File size must not exceed 5 MB.",
            true
        );

        setJarvisStatus("File rejected. Size limit exceeded.");

        return;

    }

    if (file.size === 0) {

        resumeFile.value = "";

        updateFileInfo("The selected file is empty.");

        setStatus(
            "Please select a valid resume file.",
            true
        );

        return;

    }

    updateFileInfo(
        "Reading: " + file.name
    );

    analyzeBtn.disabled = true;

    setStatus("JARVIS is reading your resume...");

    setJarvisStatus("Resume input detected. Extracting text...");

    try {

        let extractedText = "";

        if (extension === "pdf") {

            extractedText = await extractPDF(file);

        } else {

            extractedText = await extractDOCX(file);

        }

        extractedText = extractedText
            .replace(/\u0000/g, "")
            .trim()
            .slice(0, 22000);

        if (extractedText.length < 30) {

            throw new Error(
                "Readable text was not found. This may be a scanned PDF."
            );

        }

        extractedResumeText = extractedText;

        selectedResumeFile = file;

        updateFileInfo(
            "✓ " + file.name + " · " +
            (file.size / 1024).toFixed(1) + " KB"
        );

        setStatus(
            "Resume successfully uploaded and read."
        );

        setJarvisStatus(
            "Resume successfully extracted. Awaiting analysis command."
        );

    } catch (error) {

        console.error(
            "Resume extraction error:",
            error
        );

        extractedResumeText = "";
        selectedResumeFile = null;

        updateFileInfo(
            "Unable to read this resume."
        );

        setStatus(
            error.message || "Unable to read resume.",
            true
        );

        setJarvisStatus(
            "Resume extraction failed. Please upload another file."
        );

    } finally {

        analyzeBtn.disabled = false;

    }

}


/* =========================================
   FILE INPUT CHANGE
========================================= */

resumeFile.addEventListener("change", async function () {

    const file = resumeFile.files[0];

    if (!file) {
        return;
    }

    await readResume(file);

});


/* =========================================
   DRAG AND DROP
========================================= */

uploadBox.addEventListener("dragover", event => {

    event.preventDefault();

    uploadBox.classList.add("drag-over");

});


uploadBox.addEventListener("dragleave", () => {

    uploadBox.classList.remove("drag-over");

});


uploadBox.addEventListener("drop", async event => {

    event.preventDefault();

    uploadBox.classList.remove("drag-over");

    const file = event.dataTransfer.files[0];

    if (!file) {
        return;
    }

    const transfer = new DataTransfer();

    transfer.items.add(file);

    resumeFile.files = transfer.files;

    await readResume(file);

});


/* =========================================
   SAFE LIST DISPLAY
========================================= */

function fillList(element, items, emptyMessage) {

    element.replaceChildren();

    const values = Array.isArray(items)
        ? items
        : [];

    if (values.length === 0) {

        const li = document.createElement("li");

        li.textContent = emptyMessage;

        element.appendChild(li);

        return;

    }

    values.forEach(item => {

        const li = document.createElement("li");

        li.textContent = String(item);

        element.appendChild(li);

    });

}


/* =========================================
   DISPLAY ATS RESULT
========================================= */

function displayResults(result) {

    const rawScore = Number(result.score);

    if (!Number.isFinite(rawScore)) {

        throw new Error(
            "The AI service returned an invalid ATS score."
        );

    }

    const score = Math.round(
        Math.max(0, Math.min(100, rawScore))
    );

    const passed = score >= 60;

    const resultColor = passed
        ? "#45D6A0"
        : "#F05252";


    /* SCORE */

    resultScore.textContent = score;

    scoreCircle.style.setProperty(
        "--score-percent",
        `${score}%`
    );

    scoreCircle.style.background = `
        conic-gradient(
            ${resultColor} ${score}%,
            rgba(255,255,255,0.07) ${score}%
        )
    `;


    /* PASS / FAIL */

    resultStatus.textContent = passed
        ? "PASS"
        : "FAIL";

    resultStatus.classList.toggle(
        "fail",
        !passed
    );

    resultTitle.textContent = passed
        ? "Your resume passed the ATS test."
        : "Your resume needs improvement.";


    /* OPTIONAL SUMMARY */

    resultSummary.textContent =
        result.summary || "";

    resultSummary.classList.toggle(
        "hidden",
        !result.summary
    );


    /* STRENGTHS */

    fillList(
        strengthsList,
        result.strengths,
        "No specific strengths were returned."
    );


    /* WEAKNESSES */

    fillList(
        weaknessesList,
        result.weaknesses,
        "No specific weaknesses were returned."
    );


    /* IMPROVEMENT IDEAS */

    fillList(
        suggestionsList,
        result.suggestions ??
        result.improvementSuggestions ??
        [],
        "No improvement suggestions were returned."
    );


    return {
        score,
        status: passed ? "PASS" : "FAIL"
    };

}


/* =========================================
   GET LOGGED-IN USER
========================================= */

async function getLoggedInUser() {

    const {
        data,
        error
    } = await supabaseClient.auth.getSession();

    if (error) {
        throw new Error(error.message);
    }

    if (!data.session) {

        throw new Error(
            "Your login session is missing. Please login again."
        );

    }

    currentUser = data.session.user;

    return currentUser;

}


/* =========================================
   SAVE ATS HISTORY
========================================= */

async function saveHistory(score, status) {

    if (!currentUser) {

        throw new Error(
            "Cannot save history without a login session."
        );

    }

    const { error } = await supabaseClient
        .from("ats_history")
        .insert({
            user_id: currentUser.id,
            score: score,
            status: status
        });

    if (error) {

        console.error(
            "ATS history save error:",
            error
        );

        throw new Error(error.message);

    }

}


/* =========================================
   ANALYSE RESUME
========================================= */

atsForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    if (isAnalyzing) {
        return;
    }

    /* MODE VALIDATION */

    if (!selectedMode) {

        setStatus(
            "Please select an analysis mode first.",
            true
        );

        return;

    }


    /* FILE VALIDATION */

    if (!extractedResumeText || !selectedResumeFile) {

        setStatus(
            "Please upload a readable resume first.",
            true
        );

        return;

    }


    /* JOB DESCRIPTION VALIDATION */

    const jdText = jobDescription.value.trim();

    if (selectedMode === "withJD" && !jdText) {

        setStatus(
            "Please enter the job description.",
            true
        );

        jobDescription.focus();

        return;

    }


    isAnalyzing = true;

    analyzeBtn.disabled = true;

    analyzeBtn.innerHTML =
        '<span class="button-reactor">◉</span> JARVIS IS ANALYSING...';

    atsView.classList.add("scanning");

    setStatus(
        "JARVIS is analysing your resume. Please wait..."
    );

    setJarvisStatus(
        "Analysis running. Evaluating resume compatibility..."
    );


    try {

        /* LOGIN SESSION */

        await getLoggedInUser();


        /* AI EDGE FUNCTION */

        const {
            data,
            error
        } = await supabaseClient.functions.invoke(
            "analyze-resume",
            {
                body: {
                    mode: selectedMode,
                    resumeText: extractedResumeText,
                    jobDescription: selectedMode === "withJD"
                        ? jdText
                        : ""
                }
            }
        );


        if (error) {

            throw new Error(
                error.message ||
                "ATS analysis request failed."
            );

        }


        if (!data || data.error) {

            throw new Error(
                data?.error ||
                "No analysis result received."
            );

        }


        /* DISPLAY RESULT */

        const result = displayResults(data);

        resultSection.classList.remove("hidden");

        modeSection.classList.add("hidden");

        uploadSection.classList.add("hidden");

        setJarvisStatus(
            "Analysis completed. Preparing your ATS report."
        );


        /* SAVE HISTORY */

        try {

            await saveHistory(
                result.score,
                result.status
            );

            setJarvisStatus(
                "Analysis complete. Your report has been archived."
            );

        } catch (historyError) {

            console.error(
                "History could not be saved:",
                historyError
            );

            setJarvisStatus(
                "Analysis complete. History could not be saved. Check database setup."
            );

        }


        resultSection.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });


    } catch (error) {

        console.error(
            "ATS analysis error:",
            error
        );

        setStatus(
            error.message ||
            "Something went wrong. Please try again.",
            true
        );

        setJarvisStatus(
            "Analysis unsuccessful. Please check your input and retry."
        );

    } finally {

        isAnalyzing = false;

        analyzeBtn.disabled = false;

        analyzeBtn.innerHTML =
            '<span class="button-reactor">◉</span> INITIATE ATS SCAN <span>→</span>';

        atsView.classList.remove("scanning");

    }

});


/* =========================================
   DATE FORMATTING
========================================= */

function formatHistoryDate(dateValue) {

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
        return "Date unavailable";
    }

    return new Intl.DateTimeFormat(
        undefined,
        {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        }
    ).format(date);

}


/* =========================================
   HISTORY EMPTY STATE
========================================= */

function showHistoryMessage(message, className = "history-empty") {

    historyList.replaceChildren();

    const messageElement = document.createElement("div");

    messageElement.className = className;

    messageElement.textContent = message;

    historyList.appendChild(messageElement);

}


/* =========================================
   RENDER HISTORY
========================================= */

function renderHistory(records) {

    historyList.replaceChildren();

    if (!records || records.length === 0) {

        showHistoryMessage(
            "No ATS attempts yet. Complete your first resume scan!"
        );

        return;

    }


    // Records are received oldest first.
    // This makes the attempt numbers remain consistent.

    const newestFirst = [...records].reverse();

    newestFirst.forEach((record, index) => {

        const attemptNumber =
            records.length - index;

        const score = Math.max(
            0,
            Math.min(100, Number(record.score) || 0)
        );

        const status = score >= 60
            ? "PASS"
            : "FAIL";


        const item = document.createElement("article");

        item.className = "history-item";


        /* LEFT INFORMATION */

        const main = document.createElement("div");

        main.className = "history-item-main";


        const attempt = document.createElement("strong");

        attempt.textContent =
            `Attempt #${attemptNumber}`;


        const date = document.createElement("span");

        date.textContent =
            formatHistoryDate(record.created_at);


        main.append(attempt, date);


        /* RIGHT INFORMATION */

        const resultArea = document.createElement("div");

        resultArea.className = "history-item-result";


        const scoreElement = document.createElement("strong");

        scoreElement.className = "history-score";

        scoreElement.textContent =
            `${score}/100`;


        const badge = document.createElement("span");

        badge.className = "history-status";

        badge.textContent = status;

        badge.classList.toggle(
            "fail",
            status === "FAIL"
        );


        resultArea.append(
            scoreElement,
            badge
        );


        item.append(
            main,
            resultArea
        );

        historyList.appendChild(item);

    });

}


/* =========================================
   LOAD USER HISTORY
========================================= */

async function loadHistory() {

    showHistoryMessage(
        "Loading your ATS history...",
        "history-loading"
    );

    try {

        const user = await getLoggedInUser();

        const {
            data,
            error
        } = await supabaseClient
            .from("ats_history")
            .select("id, score, status, created_at")
            .eq("user_id", user.id)
            .order("created_at", {
                ascending: true
            });


        if (error) {

            throw new Error(
                error.message
            );

        }

        renderHistory(data);

    } catch (error) {

        console.error(
            "ATS history loading error:",
            error
        );

        showHistoryMessage(
            "Unable to load history. Check your login session and Supabase ATS history table."
        );

    }

}


/* =========================================
   HISTORY BUTTON EVENT
========================================= */

window.addEventListener(
    "ats:history-open",
    loadHistory
);


/* =========================================
   RESET ATS TEST
========================================= */

resetBtn.addEventListener("click", function () {

    if (isAnalyzing) {
        return;
    }

    atsForm.reset();

    selectedMode = null;

    extractedResumeText = "";

    selectedResumeFile = null;


    /* RESET MODE BUTTONS */

    withJDButton.classList.remove("selected");

    withoutJDButton.classList.remove("selected");

    withJDButton.setAttribute("aria-pressed", "false");

    withoutJDButton.setAttribute("aria-pressed", "false");


    /* RESET SECTIONS */

    resultSection.classList.add("hidden");

    uploadSection.classList.add("hidden");

    jobDescriptionSection.classList.add("hidden");

    modeSection.classList.remove("hidden");


    /* RESET FILE INFORMATION */

    updateFileInfo("No file selected");

    resumeFile.value = "";


    /* RESET STATUS */

    setStatus("");

    setJarvisStatus(
        "Systems ready. Awaiting resume input."
    );


    /* CLEAR OLD RESULT */

    resultScore.textContent = "0";

    resultStatus.textContent = "PENDING";

    resultStatus.classList.remove("fail");

    resultTitle.textContent = "Resume scan complete";

    resultSummary.textContent = "";

    resultSummary.classList.add("hidden");

    scoreCircle.style.setProperty(
        "--score-percent",
        "0%"
    );

    scoreCircle.style.background = `
        conic-gradient(
            #D6A943 0%,
            rgba(255,255,255,0.07) 0%
        )
    `;


    strengthsList.replaceChildren();

    weaknessesList.replaceChildren();

    suggestionsList.replaceChildren();


    /* RETURN TO TOP */

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

});
