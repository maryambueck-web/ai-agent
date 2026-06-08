# Job Finder + Application Draft Assistant MVP

This repository contains a minimal Node.js backend for the first MVP of a job-finding agent.

## What it supports

- Upload a CV as PDF or DOCX
- Enter study field, target role, city, language, and preferred work type
- Search job listings from a mocked allowed source set
- Rank jobs by fit score
- Create tailored CV suggestions and application text
- Require explicit user approval before submission

## Architecture

- `src/backend/server.js`: Express API server and static frontend server
- `src/backend/tools.js`: core job search, scoring, and draft generation functions
- `src/frontend`: simple browser UI for searching jobs and generating drafts

## Getting started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Run the development server:

   ```bash
   npm run dev
   ```

3. Open the web UI:

   - Visit `http://localhost:4000`

4. Run tests:

   ```bash
   npm test
   ```

## Commands

- `npm install`
  - What: installs Node.js dependencies for the project.
  - Where: run from the project root.
  - Why: required before running, testing, or deploying the app.

- `npm run dev`
  - What: starts the Express server in development mode with `nodemon`.
  - Where: project root.
  - Why: use this while developing to automatically reload on file changes.

- `npm start`
  - What: starts the app in production mode with Node.js.
  - Where: project root.
  - Why: use this for production-like execution or remote deployment.

- `npm test`
  - What: runs the Jest unit test suite.
  - Where: project root.
  - Why: verify that backend logic and app behavior remain correct.

- `git push origin main`
  - What: pushes local commits to the GitHub `main` branch.
  - Where: after committing changes.
  - Why: publish code updates and share the latest project state.

- `docker build -t job-finder-agent .`
  - What: builds a Docker image for the app.
  - Where: project root.
  - Why: package the app as a container for local testing or cloud deployment.

- `docker run -p 4000:4000 job-finder-agent`
  - What: runs the built Docker container locally.
  - Where: after building the image.
  - Why: access the app at `http://localhost:4000` and verify container behavior.

- `heroku create`
  - What: creates a new Heroku app.
  - Where: project root, with the Heroku CLI installed.
  - Why: set up a remote host for deployment.

- `git push heroku main`
  - What: deploys the repo to Heroku.
  - Where: after creating the Heroku app.
  - Why: publish the app to a Heroku-hosted URL.

5. API Endpoints:

- `POST /api/upload-cv` - upload a CV file
- `POST /api/search-jobs` - search jobs by role/location/keywords
- `POST /api/score-job-fit` - score a job for the profile
- `POST /api/create-application-draft` - generate tailored application text
- `POST /api/request-approval` - create approval request metadata
- `POST /api/submit-application` - submit only after explicit approval

## Deployment

This project is now a deployable fullstack app:

- backend: Node.js + Express
- frontend: static UI served from `src/frontend`
- production entrypoint: `npm start`

### Docker deployment

Build and run locally with Docker:

```bash
docker build -t job-finder-agent .
docker run -p 4000:4000 job-finder-agent
```

Then open `http://localhost:4000`.

### Heroku deployment

1. Install the Heroku CLI
2. Create a new app:
   ```bash
   heroku create
   ```
3. Push the repo:
   ```bash
   git push heroku main
   ```

Heroku uses `Procfile` and the `start` script.

### Render

This repo now includes `render.yaml` for Render deployment.

To deploy on Render:

1. Push the repo to GitHub.
2. Sign in to Render and create a new Web Service.
3. Connect your repository and select the `main` branch.
4. Render will use `render.yaml` and run:
   - `npm install`
   - `npm start`
5. The app will be available at the Render URL.

Render will serve both the frontend and API from the same domain.

### Railway / other hosts

Use the existing `Dockerfile` or Node start command.

- Set the deploy command to `npm start`
- Ensure the host uses `PORT` from the environment
- The app will serve both the API and the web UI from the same URL

Once deployed, the app is available at the remote URL and all endpoints work from the same domain.

## Usage

Who can use it

- Developers: to validate and extend the backend / frontend logic.
- Product owners: to test the job search and application draft flow.
- Colleagues: to run the app locally or deploy it for team review.

How and where to use it

- Locally:
  1. Clone the repo.
  2. Run `npm install`.
  3. Start the app with `npm run dev`.
  4. Open `http://localhost:4000` in a browser.

- Remote / shared use:
  1. Deploy the app using Docker, Heroku, Render, Railway, or another host.
  2. Share the deployed URL with your team.
  3. Use the same browser UI and API endpoints from that URL.

What users can do

- Search for jobs via the web UI.
- Review search results and inspect job details.
- Score a job fit based on profile text.
- Generate an application draft for a selected job.

## Troubleshooting

- `Cannot GET /api/search-jobs`
  - Cause: the endpoint requires `POST`, not `GET`.
  - Fix: use `curl -X POST ...` or the web UI.

- `Address already in use` or `PORT already in use`
  - Cause: another process is listening on port `4000`.
  - Fix: stop the conflicting process or set `PORT` before starting, e.g. `PORT=5000 npm run dev`.

- `npm test` fails
  - Cause: missing dependencies or a syntax issue.
  - Fix: run `npm install`, then rerun `npm test`.

- `docker build` fails
  - Cause: Docker daemon not running or missing files.
  - Fix: start Docker Desktop / Docker Engine and ensure `.dockerignore` is correct.

- UI does not load / blank page
  - Cause: backend server not running or wrong port.
  - Fix: confirm `npm run dev` is active and open `http://localhost:4000`.

- Remote deployment returns errors
  - Cause: environment variables or build configuration.
  - Fix: verify the deploy command is `npm start`, and the host provides `PORT`.

## Safety rules

- Never submit or apply without explicit approval of company, job title, CV version, and application text.
- Never invent skills, grades, work experience, certificates, languages, employment dates, or university information.
