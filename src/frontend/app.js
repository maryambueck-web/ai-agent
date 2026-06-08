const resultsEl = document.getElementById("results");
const searchForm = document.getElementById("search-form");
const profileText = document.getElementById("profile-text");
const metricsSummary = document.getElementById("metrics-summary");
const pageViewsEl = document.getElementById("metric-pageViews");
const searchesEl = document.getElementById("metric-searches");
const draftsEl = document.getElementById("metric-drafts");
const scoreRequestsEl = document.getElementById("metric-scoreRequests");
const approvalsEl = document.getElementById("metric-approvals");
const recentActionsEl = document.getElementById("recent-actions");

function renderMessage(text) {
  resultsEl.innerHTML = `<div class="message">${text}</div>`;
}

function renderJobs(jobs) {
  if (!jobs || jobs.length === 0) {
    renderMessage("No jobs found for this search.");
    return;
  }

  resultsEl.innerHTML = jobs
    .map(
      (job) => `
      <div class="job-card">
        <h3>${job.title}</h3>
        <small>${job.company} · ${job.location}</small>
        <p>${job.description}</p>
        <div class="job-actions">
          <button data-action="score" data-job='${JSON.stringify(job)}'>Score fit</button>
          <button data-action="draft" data-job='${JSON.stringify(job)}'>Create draft</button>
          <a href="${job.url}" target="_blank" rel="noreferrer">View job</a>
        </div>
      </div>
    `
    )
    .join("");
}

async function searchJobs(event) {
  event.preventDefault();

  const role = document.getElementById("role").value.trim();
  const location = document.getElementById("location").value.trim();
  const keywords = document.getElementById("keywords").value
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);

  renderMessage("Searching jobs...");

  try {
    const response = await fetch("/api/search-jobs", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ role, location, keywords })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || "Search failed");
    }

    const data = await response.json();
    renderJobs(data.jobs);
    await loadMetrics();
  } catch (error) {
    renderMessage(error.message);
  }
}

async function loadMetrics() {
  try {
    const response = await fetch("/api/metrics");
    if (!response.ok) return;
    const data = await response.json();
    metricsSummary.innerHTML = `
      <strong>${data.pageViews}</strong> visitors ·
      <strong>${data.searches}</strong> searches ·
      <strong>${data.draftsCreated}</strong> drafts ·
      <strong>${data.scoreRequests}</strong> fit checks ·
      <strong>${data.approvals}</strong> approvals
    `;

    pageViewsEl.textContent = data.pageViews;
    searchesEl.textContent = data.searches;
    draftsEl.textContent = data.draftsCreated;
    scoreRequestsEl.textContent = data.scoreRequests;
    approvalsEl.textContent = data.approvals;

    recentActionsEl.innerHTML = "";
    (data.recentActions || []).forEach(action => {
      const li = document.createElement("li");
      li.textContent = `${new Date(action.timestamp).toLocaleString()} — ${action.event}`;
      recentActionsEl.appendChild(li);
    });
  } catch (error) {
    console.warn("Failed to load metrics", error);
  }
}

async function handleJobAction(event) {
  const button = event.target.closest("button");
  if (!button) return;

  const action = button.dataset.action;
  const job = JSON.parse(button.dataset.job);

  if (action === "score") {
    await scoreJob(job);
  } else if (action === "draft") {
    await createDraft(job);
  }
}

async function scoreJob(job) {
  renderMessage("Scoring job fit...");

  try {
    const response = await fetch("/api/score-job-fit", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        job_description: job.description,
        user_profile: profileText.value
      })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || "Scoring failed");
    }

    const result = await response.json();
    renderMessage(`Fit score: ${result.score}%\nMissing: ${result.missingSkills.join(", ") || "None"}`);
  } catch (error) {
    renderMessage(error.message);
  }
}

async function createDraft(job) {
  renderMessage("Creating application draft...");

  try {
    const response = await fetch("/api/create-application-draft", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        job_description: job,
        cv_text: profileText.value,
        language: "English"
      })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || "Draft creation failed");
    }

    const draft = await response.json();
    resultsEl.innerHTML = `
      <div class="job-card">
        <h3>Application draft for ${job.title}</h3>
        <p><strong>Summary:</strong> ${draft.cvSummary}</p>
        <p><strong>Cover Letter:</strong></p>
        <pre>${draft.coverLetter}</pre>
        <p><strong>Application Text:</strong></p>
        <pre>${draft.applicationText}</pre>
      </div>
    `;
    await loadMetrics();
  } catch (error) {
    renderMessage(error.message);
  }
}

searchForm.addEventListener("submit", searchJobs);
resultsEl.addEventListener("click", handleJobAction);

const searchAllGermanyButton = document.getElementById("search-all-germany");
const searchAllCitiesButton = document.getElementById("search-all-cities");

searchAllGermanyButton.addEventListener("click", () => {
  document.getElementById("role").value = "";
  document.getElementById("location").value = "Germany";
  document.getElementById("keywords").value = "";
  searchJobs({ preventDefault: () => {} });
});

searchAllCitiesButton.addEventListener("click", () => {
  document.getElementById("role").value = "";
  document.getElementById("location").value = "";
  document.getElementById("keywords").value = "";
  searchJobs({ preventDefault: () => {} });
});

loadMetrics();
renderMessage("Ready. Enter a role and location to begin.");
