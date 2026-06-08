const sampleJobs = [
  {
    id: "job-001",
    title: "Working Student Java Developer",
    company: "TechCampus GmbH",
    location: "Berlin, Germany",
    description: "We are looking for a working student Java developer to support our backend team. Required skills: Java, Git, SQL, REST APIs, Collections. Nice to have: Spring Boot, Docker, cloud knowledge.",
    url: "https://example.com/jobs/job-001"
  },
  {
    id: "job-002",
    title: "Intern Java Software Engineer",
    company: "Berlin Digital Labs",
    location: "Remote / Berlin",
    description: "Java-focused internship in a software development team. Required: Java, Gradle, Git, SQL. Bonus: Docker, Kubernetes, Spring Boot.",
    url: "https://example.com/jobs/job-002"
  },
  {
    id: "job-003",
    title: "Student Software Developer",
    company: "Innovate Solutions AG",
    location: "Munich, Germany",
    description: "Support development with Java, Git, SQL, agile processes. Relevant for computer science students. Preferred: Spring, Docker, cloud services.",
    url: "https://example.com/jobs/job-003"
  }
];

const approvals = new Map();

const functionDefinitions = [
  {
    type: "function",
    name: "search_jobs",
    description: "Search allowed job sources for jobs matching the user's profile.",
    parameters: {
      type: "object",
      properties: {
        role: { type: "string" },
        location: { type: "string" },
        keywords: {
          type: "array",
          items: { type: "string" }
        }
      },
      required: ["role", "location"]
    }
  },
  {
    type: "function",
    name: "score_job_fit",
    description: "Score how well a job fits the user's CV and study background.",
    parameters: {
      type: "object",
      properties: {
        job_description: { type: "string" },
        user_profile: { type: "string" }
      },
      required: ["job_description", "user_profile"]
    }
  },
  {
    type: "function",
    name: "create_application_draft",
    description: "Create a tailored CV summary and cover letter draft.",
    parameters: {
      type: "object",
      properties: {
        job_description: { type: "string" },
        cv_text: { type: "string" },
        language: { type: "string" }
      },
      required: ["job_description", "cv_text", "language"]
    }
  },
  {
    type: "function",
    name: "request_user_approval",
    description: "Ask the user for permission before submitting an application.",
    parameters: {
      type: "object",
      properties: {
        company: { type: "string" },
        job_title: { type: "string" },
        application_text: { type: "string" }
      },
      required: ["company", "job_title", "application_text"]
    }
  },
  {
    type: "function",
    name: "submit_application",
    description: "Submit an approved application through an allowed channel.",
    parameters: {
      type: "object",
      properties: {
        job_id: { type: "string" },
        cv_file_path: { type: "string" },
        cover_letter_text: { type: "string" },
        approval_id: { type: "string" }
      },
      required: ["job_id", "cv_file_path", "cover_letter_text", "approval_id"]
    }
  }
];

function search_jobs({ role, location, keywords = [] }) {
  const normalizedRole = role.toLowerCase();
  const normalizedLocation = location.toLowerCase();
  const normalizedKeywords = keywords.map((k) => k.toLowerCase());

  const hits = sampleJobs.map((job) => {
    const score = [
      job.title.toLowerCase().includes(normalizedRole),
      job.description.toLowerCase().includes(normalizedRole),
      job.location.toLowerCase().includes(normalizedLocation)
    ].filter(Boolean).length;

    const keywordScore = normalizedKeywords.reduce((sum, keyword) => {
      return sum + (job.description.toLowerCase().includes(keyword) ? 1 : 0);
    }, 0);

    return {
      ...job,
      fitBase: score + keywordScore
    };
  });

  return hits
    .filter((job) => job.fitBase > 0)
    .sort((a, b) => b.fitBase - a.fitBase)
    .slice(0, 10)
    .map(({ fitBase, ...job }) => job);
}

function score_job_fit({ job_description, user_profile }) {
  const profileTerms = user_profile
    .toLowerCase()
    .split(/[^a-z0-9äöüß]+/)
    .filter(Boolean);

  const descriptionTerms = job_description
    .toLowerCase()
    .split(/[^a-z0-9äöüß]+/)
    .filter(Boolean);

  const matched = profileTerms.filter((term) => descriptionTerms.includes(term));
  const uniqueProfile = Array.from(new Set(profileTerms));
  const uniqueDescription = Array.from(new Set(descriptionTerms));

  const score = Math.min(100, Math.round((matched.length / Math.max(uniqueDescription.length, 1)) * 100));

  const requiredSkills = ["java", "git", "gradle", "collections", "sql", "spring", "docker", "spring boot"];
  const missing = requiredSkills.filter((skill) => {
    return descriptionTerms.includes(skill) && !profileTerms.includes(skill);
  });

  const good = ["java", "git", "sql", "gradle", "collections", "student"].filter((skill) => {
    return descriptionTerms.includes(skill) && profileTerms.includes(skill);
  });

  return {
    score,
    goodFit: good,
    missingSkills: missing,
    why: `The job matches your studies and software development background. Good overlap in Java, Git, SQL, and student status.`
  };
}

function create_application_draft({ job_description, cv_text, language }) {
  const lang = (language || "English").toLowerCase();
  const isGerman = lang.startsWith("de") || lang.startsWith("ger");

  const jobObject = typeof job_description === "object" && job_description !== null
    ? job_description
    : { title: "Java Developer", company: "your company", description: String(job_description || "") };

  const summary = `Tailored CV summary: Focus on Java development, Git version control, Gradle build automation, SQL data handling, and project work from your computer science studies.`;
  const coverLetter = isGerman
    ? `Sehr geehrtes Team,\n\nals Student der Informatik mit Erfahrung in Java, Git, Gradle, Collections und SQL freue ich mich, mich für die Position zu bewerben. Ich möchte Ihr Team mit meiner schnellen Auffassungsgabe, meiner strukturierten Arbeitsweise und meinem Interesse an moderner Softwareentwicklung unterstützen.\n\nMit freundlichen Grüßen,\n[Name]`
    : `Dear team,\n\nas a computer science student with experience in Java, Git, Gradle, Collections, and SQL, I am excited to apply for this role. I would like to support your team with my strong analytical skills, disciplined work style, and motivation for modern software development.\n\nSincerely,\n[Name]`;

  const applicationText = isGerman
    ? `Bewerbung als ${jobObject.title || "Java Developer"} bei ${jobObject.company || "Ihrem Unternehmen"}. Ich bringe Java, Git, Gradle und SQL mit und möchte als Werkstudent im Bereich Softwareentwicklung Verantwortung übernehmen.`
    : `Application for ${jobObject.title || "Java Developer"} at ${jobObject.company || "your company"}. I bring Java, Git, Gradle, and SQL experience and want to contribute as a working student in software development.`;

  return {
    cvSummary: summary,
    coverLetter,
    applicationText
  };
}

function request_user_approval({ company, job_title, application_text }) {
  const approvalId = `approval-${Date.now()}`;
  approvals.set(approvalId, {
    company,
    job_title,
    application_text,
    approved: false
  });

  return {
    approvalId,
    message: `Please approve applying to ${job_title} at ${company}.\n\nApplication text:\n${application_text}`
  };
}

function submit_application({ job_id, cv_file_path, cover_letter_text, approval_id }) {
  const approval = approvals.get(approval_id);

  if (!approval) {
    throw new Error("Approval ID not found. User approval is required before submission.");
  }

  // Hard safety rule: do not submit without explicit approval.
  if (!approval.approved) {
    throw new Error("Application not approved yet. Please approve the exact company, job title, CV version, and application text before submission.");
  }

  return {
    job_id,
    cv_file_path,
    cover_letter_text,
    status: "submitted",
    message: "Application packaged for submission through an approved channel."
  };
}

function approve_application(approvalId) {
  const approval = approvals.get(approvalId);
  if (!approval) {
    throw new Error("Approval ID not found.");
  }
  approval.approved = true;
  return approval;
}

module.exports = {
  functionDefinitions,
  search_jobs,
  score_job_fit,
  create_application_draft,
  request_user_approval,
  submit_application,
  approve_application
};
