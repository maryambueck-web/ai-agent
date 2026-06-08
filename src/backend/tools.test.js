const {
  search_jobs,
  score_job_fit,
  create_application_draft,
  request_user_approval,
  approve_application,
  submit_application
} = require("./tools");

describe("backend tools", () => {
  test("search_jobs returns Berlin Java-related jobs", () => {
    const jobs = search_jobs({ role: "Java developer", location: "Berlin", keywords: ["Git"] });
    expect(jobs.length).toBeGreaterThan(0);
    expect(jobs[0]).toHaveProperty("id");
    expect(jobs[0].location.toLowerCase()).toContain("berlin");
  });

  test("score_job_fit returns a score and missing skills", () => {
    const result = score_job_fit({
      job_description: "Java developer role with Git, SQL, Gradle, and Spring Boot",
      user_profile: "Java Git SQL student"
    });

    expect(result).toHaveProperty("score");
    expect(result.score).toBeGreaterThan(0);
    expect(result.goodFit).toEqual(expect.arrayContaining(["java", "git", "sql"]));
    expect(Array.isArray(result.missingSkills)).toBe(true);
  });

  test("create_application_draft returns English and German drafts", () => {
    const englishDraft = create_application_draft({
      job_description: { title: "Java Developer", company: "TechCorp" },
      cv_text: "Experienced Java student.",
      language: "English"
    });

    expect(englishDraft.applicationText).toContain("Java Developer at TechCorp");
    expect(englishDraft.coverLetter).toContain("Dear team");

    const germanDraft = create_application_draft({
      job_description: { title: "Java Developer", company: "TechCorp" },
      cv_text: "Erfahrener Java-Student.",
      language: "German"
    });

    expect(germanDraft.applicationText).toContain("Bewerbung als Java Developer bei TechCorp");
    expect(germanDraft.coverLetter).toContain("Sehr geehrtes Team");
  });

  test("approval flow requires approval before submission", () => {
    const approval = request_user_approval({
      company: "TestCo",
      job_title: "Dev",
      application_text: "Please approve this application text."
    });

    expect(approval).toHaveProperty("approvalId");
    expect(approval.message).toContain("Please approve applying to Dev at TestCo");

    expect(() => {
      submit_application({
        job_id: "job-001",
        cv_file_path: "/tmp/cv.pdf",
        cover_letter_text: "Hello",
        approval_id: approval.approvalId
      });
    }).toThrow("Application not approved yet");

    const approved = approve_application(approval.approvalId);
    expect(approved.approved).toBe(true);

    const submission = submit_application({
      job_id: "job-001",
      cv_file_path: "/tmp/cv.pdf",
      cover_letter_text: "Hello",
      approval_id: approval.approvalId
    });

    expect(submission.status).toBe("submitted");
    expect(submission.job_id).toBe("job-001");
  });
});
