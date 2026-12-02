
// NAVIGATION
function showPage(pageId, button) {
    document.querySelectorAll(".page").forEach(page => {
        page.classList.remove("active-page");
    });

    document.getElementById(pageId).classList.add("active-page");

    document.querySelectorAll(".nav-link").forEach(link => {
        link.classList.remove("active");
    });

    if (button) {
        button.classList.add("active");
    } else {
        const links = document.querySelectorAll(".nav-link");
        links.forEach(link => {
            if (link.getAttribute("onclick").includes(pageId)) {
                link.classList.add("active");
            }
        });
    }
}

// PROFILE
const profileFields = [
    "fullName", "jobTitle", "email", "phone",
    "address", "summary", "education",
    "experience", "skills", "languages"
];

function getProfile() {
    const profile = {};

    profileFields.forEach(field => {
        profile[field] = document.getElementById(field).value.trim();
    });

    return profile;
}

function loadProfile() {
    const saved = localStorage.getItem("smartcvProfile");

    if (!saved) return;

    const profile = JSON.parse(saved);

    profileFields.forEach(field => {
        document.getElementById(field).value = profile[field] || "";
    });
}

document.getElementById("profileForm").addEventListener("submit", function(e) {
    e.preventDefault();

    localStorage.setItem("smartcvProfile", JSON.stringify(getProfile()));

    alert("Your profile has been saved successfully!");
});

loadProfile();

// SAFE HTML
function escapeHTML(value) {
    return String(value || "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

// CV GENERATOR
function generateCV() {
    const profile = getProfile();

    localStorage.setItem("smartcvProfile", JSON.stringify(profile));

    if (!profile.fullName) {
        alert("Please enter your full name in My Profile first.");
        return;
    }

    const template = document.getElementById("template").value;
    const preview = document.getElementById("cvPreview");

    preview.className = "cv-preview " + template + "-template";

    preview.innerHTML = `
        <h1>${escapeHTML(profile.fullName)}</h1>
        <p><strong>${escapeHTML(profile.jobTitle)}</strong></p>

        <p>${escapeHTML(profile.email)} |
        ${escapeHTML(profile.phone)}</p>

        <p>${escapeHTML(profile.address)}</p>

        <hr>

        <h3>PROFESSIONAL SUMMARY</h3>
        <p>${escapeHTML(profile.summary)}</p>

        <h3>EDUCATION</h3>
        <p>${escapeHTML(profile.education)}</p>

        <h3>EXPERIENCE</h3>
        <p>${escapeHTML(profile.experience)}</p>

        <h3>SKILLS</h3>
        <p>${escapeHTML(profile.skills)}</p>

        <h3>LANGUAGES</h3>
        <p>${escapeHTML(profile.languages)}</p>
    `;
}

// DOWNLOAD PDF USING PRINT
function downloadCV() {
    const preview = document.getElementById("cvPreview");

    if (preview.querySelector(".empty-message")) {
        alert("Please generate your CV first.");
        return;
    }

    const printWindow = window.open("", "_blank");

    if (!printWindow) {
        alert("Please allow pop-ups to print your CV.");
        return;
    }

    printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>My CV</title>
            <style>
                body {
                    font-family: Arial, sans-serif;
                    padding: 40px;
                    color: #222;
                }
                h1, h3 {
                    color: #5424a8;
                }
                p {
                    line-height: 1.6;
                    white-space: pre-wrap;
                }
            </style>
        </head>
        <body>
            ${preview.innerHTML}
        </body>
        </html>
    `);

    printWindow.document.close();
    printWindow.focus();

    printWindow.onload = function() {
        printWindow.print();
    };
}

// CV ANALYZER
function analyzeCV() {
    const profile = getProfile();
    const offer = document.getElementById("jobOffer").value.toLowerCase();

    const result = document.getElementById("analysisResult");

    if (!offer.trim()) {
        alert("Please paste a job description.");
        return;
    }

    const profileText = [
        profile.summary,
        profile.education,
        profile.experience,
        profile.skills,
        profile.languages
    ].join(" ").toLowerCase();

    const words = [...new Set(
        offer.match(/[a-zA-ZÀ-ÿ0-9+#.]+/g) || []
    )].filter(word => word.length > 3);

    const matched = words.filter(word => profileText.includes(word));
    const missing = words.filter(word => !profileText.includes(word));

    const score = words.length
        ? Math.round((matched.length / words.length) * 100)
        : 0;

    result.innerHTML = `
        <div class="result-card">
            <h2>Analysis Results</h2>
            <div class="score">${score}% Match</div>

            <p><strong>Matching keywords:</strong>
            ${escapeHTML(matched.join(", ") || "None")}</p>

            <p><strong>Missing keywords:</strong>
            ${escapeHTML(missing.slice(0, 20).join(", ") || "None")}</p>

            <p>Tip: Review the job description and make sure your CV
            accurately reflects your relevant skills and experience.</p>

            <small>This is a basic keyword comparison, not a full AI assessment.</small>
        </div>
    `;
}

// CHATBOT
const chatForm = document.getElementById("chatForm");
const chatInput = document.getElementById("chatInput");
const chatMessages = document.getElementById("chatMessages");

function addMessage(message, type) {
    const div = document.createElement("div");

    div.className = "message " + type;
    div.textContent = message;

    chatMessages.appendChild(div);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function getChatbotResponse(question) {
    const q = question.toLowerCase();

    if (q.includes("hello") || q.includes("hi") || q.includes("bonjour")) {
        return "Hello! Welcome to SmartCV AI. How can I help you?";
    }

    if (q.includes("cv") && (q.includes("create") || q.includes("make"))) {
        return "To create a CV, complete My Profile, then open CV Generator and click Generate CV.";
    }

    if (q.includes("skill")) {
        return "Include skills that are relevant to the job. You can mention technical skills, communication, teamwork and problem-solving when they accurately describe you.";
    }

    if (q.includes("experience")) {
        return "Describe your experience with clear examples. Include your role, tasks and achievements. Academic projects and internships can also be relevant.";
    }

    if (q.includes("summary")) {
        return "A professional summary is a short introduction explaining your background, strengths and career goals.";
    }

    if (q.includes("analy")) {
        return "Open CV Analyzer, paste a job description and compare its keywords with your profile.";
    }

    if (q.includes("education")) {
        return "List your qualifications, school or university, and dates. You can also mention relevant projects.";
    }

    if (q.includes("interview")) {
        return "Prepare by researching the role, practising clear answers and thinking of examples that demonstrate your skills.";
    }

    if (q.includes("thank")) {
        return "You're welcome! Good luck with your career journey.";
    }

    return "I can help you with CV creation, professional summaries, skills, education, experience and CV analysis. What would you like to know?";
}

chatForm.addEventListener("submit", function(e) {
    e.preventDefault();

    const question = chatInput.value.trim();

    if (!question) return;

    addMessage(question, "user-message");

    const answer = getChatbotResponse(question);

    addMessage(answer, "bot-message");

    chatInput.value = "";
});
