import * as pdfjsLib from
    "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.mjs";

pdfjsLib.GlobalWorkerOptions.workerSrc =
    "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.worker.mjs";


/* SUPABASE CONNECTION */

// Use the same project details already present in signup.js.
const SUPABASE_URL =
    "https://ijjwztisuyavzcaotats.supabase.co";

const SUPABASE_PUBLISHABLE_KEY =
    "sb_publishable_E2wn0QhCJEKI7GYc3pDTKA_SmrPaM3p";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);


/* ELEMENTS */

const withJDButton = document.getElementById("withJD");
const withoutJDButton = document.getElementById("withoutJD");

const jobDescriptionSection =
    document.getElementById("jobDescriptionSection");

const jobDescription = document.getElementById("jobDescription");

const resumeFile = document.getElementById("resumeFile");
const fileInfo = document.getElementById("fileInfo");

const extractionResult =
    document.getElementById("extractionResult");

const resumeTextPreview =
    document.getElementById("resumeTextPreview");

const atsForm = document.getElementById("atsForm");
const analyzeBtn = document.getElementById("analyzeBtn");
const statusMessage = document.getElementById("statusMessage");

const resultSection = document.getElementById("resultSection");
const resetBtn = document.getElementById("resetBtn");

let selectedMode = null;
let extractedResumeText = "";


/* STATUS MESSAGE */

function setStatus(message, isError = false) {
    statusMessage.textContent = message;
    statusMessage.classList.toggle("error", isError);
}


/* SELECT MODE */

function selectMode(mode) {

    selectedMode = mode;

    withJDButton.classList.toggle("selected", mode === "withJD");
    withoutJDButton.classList.toggle("selected", mode === "withoutJD");

    jobDescriptionSection.classList.toggle(
        "hidden",
        mode !== "withJD"
    );

    jobDescription.required = mode === "withJD";

    setStatus("");
}

withJDButton.addEventListener("click", () => {
    selectMode("withJD");
});

withoutJDButton.addEventListener("click", () => {
    selectMode("withoutJD");
});


/* PDF TEXT EXTRACTION */

async function extractPDF(file) {

    const buffer = await file.arrayBuffer();

    const pdf = await pdfjsLib.getDocument({
        data: new Uint8Array(buffer)
    }).promise;

    let pagesText = [];

    const pageCount = Math.min(pdf.numPages, 20);

    for (let pageNumber = 1; pageNumber <= pageCount; pageNumber++) {

        const page = await pdf.getPage(pageNumber);
        const content = await page.getTextContent();

        const pageText = content.items
            .map(item => item.str || "")
            .join(" ");

        pagesText.push(pageText);
    }

    return pagesText.join("\n");
}


/* DOCX TEXT EXTRACTION */

async function extractDOCX(file) {

    if (!window.mammoth) {
        throw new Error("DOCX reader could not be loaded.");
    }

    const buffer = await file.arrayBuffer();

    const result = await window.mammoth.extractRawText({
        arrayBuffer: buffer
    });

    return result.value;
}


/* FILE UPLOAD */

resumeFile.addEventListener("change", async function () {

    const file = resumeFile.files[0];

    extractedResumeText = "";
    extractionResult.classList.add("hidden");
    resultSection.classList.add("hidden");

    if (!file) {
        fileInfo.textContent = "No file selected";
        return;
    }

    const extension = file.name.split(".").pop().toLowerCase();

    if (!["pdf", "docx"].includes(extension)) {

        resumeFile.value = "";
        fileInfo.textContent = "Please upload a PDF or DOCX file.";
        setStatus("Unsupported file format.", true);
        return;
    }

    if (file.size > 5 * 1024 * 1024) {

        resumeFile.value = "";
        fileInfo.textContent = "File size must be below 5 MB.";
        setStatus("File is too large.", true);
        return;
    }

    fileInfo.textContent = `Selected: ${file.name}`;

    analyzeBtn.disabled = true;
    setStatus("Reading your resume...");

    try {

        if (extension === "pdf") {
            extractedResumeText = await extractPDF(file);
        } else {
            extractedResumeText = await extractDOCX(file);
        }

        extractedResumeText = extractedResumeText
            .replace(/\u0000/g, "")
            .trim()
            .slice(0, 22000);

        if (extractedResumeText.length < 30) {

            extractedResumeText = "";

            throw new Error(
                "Readable text not found. This may be a scanned PDF."
            );
        }

        resumeTextPreview.textContent =
            extractedResumeText.slice(0, 4000);

        extractionResult.classList.remove("hidden");

        setStatus("Resume text extracted successfully.");

    } catch (error) {

        extractedResumeText = "";

        setStatus(
            error.message || "Unable to read your resume.",
            true
        );

    } finally {

        analyzeBtn.disabled = false;

    }

});


/* ANALYSE RESUME */

atsForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    if (!selectedMode) {
        setStatus("Please select an ATS analysis mode.", true);
        return;
    }

    if (!extractedResumeText) {
        setStatus("Please upload a readable resume first.", true);
        return;
    }

    const jdText = jobDescription.value.trim();

    if (selectedMode === "withJD" && !jdText) {
        setStatus("Please enter the job description.", true);
        return;
    }

    analyzeBtn.disabled = true;
    analyzeBtn.textContent = "Analysing Resume...";
    setStatus("AI is analysing your resume. Please wait...");

    try {

        // Confirm that the user is logged in.
        const {
            data: authData,
            error: authError
        } = await supabaseClient.auth.getSession();

        if (authError || !authData.session) {
            throw new Error(
                "Your login session is missing. Please login again."
            );
        }

        // Call the secure Supabase Edge Function.
        const { data, error } =
            await supabaseClient.functions.invoke(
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
                error.message || "ATS analysis request failed."
            );
        }

        if (!data || data.error) {
            throw new Error(
                data?.error || "No analysis result received."
            );
        }

        displayResults(data);

        setStatus("ATS analysis completed successfully.");

        resultSection.classList.remove("hidden");

        resultSection.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    } catch (error) {

        console.error("ATS analysis error:", error);

        setStatus(
            error.message || "Something went wrong. Please try again.",
            true
        );

    } finally {

        analyzeBtn.disabled = false;
        analyzeBtn.textContent = "Analyse Resume →";

    }

});


/* SAFE LIST DISPLAY */

function fillList(elementId, items, emptyMessage) {

    const list = document.getElementById(elementId);

    list.replaceChildren();

    const values = Array.isArray(items) ? items : [];

    if (values.length === 0) {

        const li = document.createElement("li");
        li.textContent = emptyMessage;
        list.appendChild(li);

        return;
    }

    values.forEach(item => {

        const li = document.createElement("li");

        // textContent prevents model output being treated as HTML.
        li.textContent = String(item);

        list.appendChild(li);

    });

}


/* DISPLAY ATS RESULTS */

function displayResults(result) {

    const score = Math.max(
        0,
        Math.min(100, Number(result.score) || 0)
    );

    const passed = score >= 60;

    document.getElementById("resultScore").textContent = score;

    const scoreCircle = document.getElementById("scoreCircle");

    scoreCircle.style.setProperty("--score", `${score}%`);

    const statusBadge = document.getElementById("resultStatus");

    statusBadge.textContent = passed ? "PASS" : "FAIL";

    statusBadge.classList.toggle("fail", !passed);

    document.getElementById("resultTitle").textContent =
        passed
            ? "Your resume passed the ATS test."
            : "Your resume needs improvement.";

    document.getElementById("resultRole").textContent =
        result.roleTitle || "General resume assessment";

    document.getElementById("resultSummary").textContent =
        result.summary || "Analysis completed.";


    /* SCORE BREAKDOWN */

    const metricGrid = document.getElementById("metricGrid");

    metricGrid.replaceChildren();

    const metrics = result.metrics || {};

    Object.values(metrics).forEach(metric => {

        const max = Number(metric.max) || 1;

        const value = Math.max(
            0,
            Math.min(max, Number(metric.score) || 0)
        );

        const percent = (value / max) * 100;

        const card = document.createElement("div");
        card.className = "metric-card";

        const top = document.createElement("div");
        top.className = "metric-top";

        const label = document.createElement("span");
        label.textContent = metric.label;

        const scoreText = document.createElement("strong");
        scoreText.textContent = `${value}/${max}`;

        top.append(label, scoreText);

        const track = document.createElement("div");
        track.className = "metric-track";

        const fill = document.createElement("div");
        fill.className = "metric-fill";
        fill.style.width = `${percent}%`;

        track.appendChild(fill);

        card.append(top, track);
        metricGrid.appendChild(card);

    });


    /* FEEDBACK */

    fillList(
        "strengthsList",
        result.strengths,
        "No specific strengths returned."
    );

    fillList(
        "weaknessesList",
        result.weaknesses,
        "No specific weaknesses returned."
    );

    fillList(
        "matchedKeywordsList",
        result.matchedKeywords,
        "No matching keywords returned."
    );

    fillList(
        "missingKeywordsList",
        result.missingKeywords,
        "No additional keywords suggested."
    );

    fillList(
        "suggestionsList",
        result.suggestions,
        "No suggestions returned."
    );

}


/* RESET */

resetBtn.addEventListener("click", function () {

    atsForm.reset();

    selectedMode = null;
    extractedResumeText = "";

    withJDButton.classList.remove("selected");
    withoutJDButton.classList.remove("selected");

    jobDescriptionSection.classList.add("hidden");
    extractionResult.classList.add("hidden");
    resultSection.classList.add("hidden");

    fileInfo.textContent = "No file selected";

    setStatus("");

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

});