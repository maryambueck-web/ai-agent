const express = require("express");
const cors = require("cors");
const multer = require("multer");
const fs = require("fs");
const path = require("path");
const pdfParse = require("pdf-parse");
const mammoth = require("mammoth");
const {
  functionDefinitions,
  search_jobs,
  score_job_fit,
  create_application_draft,
  request_user_approval,
  submit_application,
  approve_application
} = require("./tools");

const uploadDir = path.join(__dirname, "../../uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const frontendDir = path.join(__dirname, "../frontend");

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`)
});
const upload = multer({ storage });

const app = express();
app.use(cors());
app.use(express.json());

const metricsFile = path.join(__dirname, "../../metrics.json");
const defaultMetrics = {
  pageViews: 0,
  searches: 0,
  draftsCreated: 0,
  scoreRequests: 0,
  approvals: 0,
  recentActions: []
};

function loadMetrics() {
  try {
    if (fs.existsSync(metricsFile)) {
      const persisted = JSON.parse(fs.readFileSync(metricsFile, "utf-8"));
      if (persisted.drafts && persisted.draftsCreated === undefined) {
        persisted.draftsCreated = persisted.drafts;
        delete persisted.drafts;
      }
      return { ...defaultMetrics, ...persisted };
    }
  } catch (error) {
    console.warn("Failed to load metrics:", error.message);
  }
  return { ...defaultMetrics };
}

function saveMetrics() {
  try {
    fs.writeFileSync(metricsFile, JSON.stringify(metrics, null, 2));
  } catch (error) {
    console.warn("Failed to save metrics:", error.message);
  }
}

function addMetricEvent(message) {
  const action = {
    timestamp: new Date().toISOString(),
    event: message
  };
  metrics.recentActions = [action, ...(metrics.recentActions || [])].slice(0, 10);
  saveMetrics();
}

function incrementMetric(key, message) {
  metrics[key] = (metrics[key] || 0) + 1;
  if (message) {
    addMetricEvent(message);
  }
  saveMetrics();
}

const metrics = loadMetrics();

app.get("/api/functions", (req, res) => {
  res.json(functionDefinitions);
});

app.get("/api/metrics", (req, res) => {
  res.json(metrics);
});

app.post("/api/upload-cv", upload.single("cv"), async (req, res) => {
  const file = req.file;
  if (!file) {
    return res.status(400).json({ error: "No file uploaded." });
  }

  try {
    const ext = path.extname(file.originalname).toLowerCase();
    let cvText = "";

    if (ext === ".pdf") {
      const dataBuffer = fs.readFileSync(file.path);
      const data = await pdfParse(dataBuffer);
      cvText = data.text;
    } else if (ext === ".docx") {
      const result = await mammoth.extractRawText({ path: file.path });
      cvText = result.value;
    } else {
      return res.status(400).json({ error: "Unsupported file type. Use PDF or DOCX." });
    }

    res.json({ filePath: file.path, cvText });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/search-jobs", (req, res) => {
  const { role, location, keywords } = req.body;
  incrementMetric("searches", `Search executed: role="${role || "any"}" location="${location || "all Germany"}" keywords="${(keywords || []).join(", ")}"`);
  try {
    const jobs = search_jobs({ role, location, keywords });
    res.json({ jobs });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/score-job-fit", (req, res) => {
  const { job_description, user_profile } = req.body;
  incrementMetric("scoreRequests", "Job fit scoring requested");
  try {
    const result = score_job_fit({ job_description, user_profile });
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/create-application-draft", (req, res) => {
  const { job_description, cv_text, language } = req.body;
  incrementMetric("draftsCreated", `Draft created for ${typeof job_description === "object" ? job_description.title : "job"}`);
  try {
    const draft = create_application_draft({ job_description, cv_text, language });
    res.json(draft);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/request-approval", (req, res) => {
  const { company, job_title, application_text } = req.body;
  try {
    const approval = request_user_approval({ company, job_title, application_text });
    res.json(approval);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/approve", (req, res) => {
  const { approvalId } = req.body;
  try {
    const approval = approve_application(approvalId);
    incrementMetric("approvals", `Approval completed: ${approvalId}`);
    res.json({ message: "Application approved.", approval });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.post("/api/submit-application", (req, res) => {
  const { job_id, cv_file_path, cover_letter_text, approval_id } = req.body;
  try {
    const result = submit_application({ job_id, cv_file_path, cover_letter_text, approval_id });
    res.json(result);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.use(express.static(frontendDir));
app.get("/", (req, res) => {
  incrementMetric("pageViews", "Page viewed");
  res.sendFile(path.join(frontendDir, "index.html"));
});

const port = process.env.PORT || 4000;
app.listen(port, () => {
  console.log(`Job Finder Agent API running on http://localhost:${port}`);
});
