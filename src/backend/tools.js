const sampleJobs = [
  {
    id: "job-001",
    title: "Working Student Java Developer",
    company: "TechCampus GmbH",
    location: "Berlin, Germany",
    description: "We are looking for a working student Java developer to support our backend team. Required skills: Java, Git, SQL, REST APIs, Collections. Nice to have: Spring Boot, Docker, cloud knowledge.",
    url: "https://www.indeed.com/jobs?q=Java+Developer&l=Berlin%2C+Germany"
  },
  {
    id: "job-002",
    title: "Intern Java Software Engineer",
    company: "Berlin Digital Labs",
    location: "Remote / Berlin",
    description: "Java-focused internship in a software development team. Required: Java, Gradle, Git, SQL. Bonus: Docker, Kubernetes, Spring Boot.",
    url: "https://www.indeed.com/jobs?q=Java+Intern&l=Berlin%2C+Germany"
  },
  {
    id: "job-003",
    title: "Student Software Developer",
    company: "Innovate Solutions AG",
    location: "Munich, Germany",
    description: "Support development with Java, Git, SQL, agile processes. Relevant for computer science students. Preferred: Spring, Docker, cloud services.",
    url: "https://www.indeed.com/jobs?q=Software+Developer&l=Munich%2C+Germany"
  },
  {
    id: "job-004",
    title: "Data Analyst",
    company: "Frankfurt Finance Labs",
    location: "Frankfurt, Germany",
    description: "Analyse data workflows and build reports for financial products using SQL and Python. Required: data analysis, Excel, SQL.",
    url: "https://www.indeed.com/jobs?q=Data+Analyst&l=Frankfurt%2C+Germany"
  },
  {
    id: "job-005",
    title: "Product Manager Intern",
    company: "Hamburg Product Studio",
    location: "Hamburg, Germany",
    description: "Support product planning and UX research for SaaS products. Required: communication, user research, agile experience.",
    url: "https://www.indeed.com/jobs?q=Product+Manager+Intern&l=Hamburg%2C+Germany"
  },
  {
    id: "job-006",
    title: "Software Development Intern",
    company: "Cologne Cloud Solutions",
    location: "Cologne, Germany",
    description: "Develop web applications with JavaScript, React, and cloud APIs. Required: JS, Git, teamwork.",
    url: "https://www.indeed.com/jobs?q=Software+Development+Intern&l=Cologne%2C+Germany"
  },
  {
    id: "job-007",
    title: "UX Designer Student",
    company: "Düsseldorf Digital",
    location: "Düsseldorf, Germany",
    description: "Design product experiences and prototypes with Figma and user testing. Preferred: UX research, visual design.",
    url: "https://www.indeed.com/jobs?q=UX+Designer&l=D%C3%BCsseldorf%2C+Germany"
  },
  {
    id: "job-008",
    title: "IT Support Trainee",
    company: "Stuttgart Tech Services",
    location: "Stuttgart, Germany",
    description: "Provide IT support for internal teams and maintain infrastructure. Required: Windows, networking, customer service.",
    url: "https://www.indeed.com/jobs?q=IT+Support+Trainee&l=Stuttgart%2C+Germany"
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
  const normalizedRole = String(role || "").toLowerCase();
  const normalizedLocation = String(location || "").toLowerCase();
  const normalizedKeywords = keywords.map((k) => k.toLowerCase());

  const hits = sampleJobs.map((job) => {
    const titleMatch = normalizedRole ? job.title.toLowerCase().includes(normalizedRole) : false;
    const descriptionMatch = normalizedRole ? job.description.toLowerCase().includes(normalizedRole) : false;
    const locationMatch = normalizedLocation ? job.location.toLowerCase().includes(normalizedLocation) : true;

    const score = [
      titleMatch,
      descriptionMatch,
      locationMatch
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
    .slice(0, 20)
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
