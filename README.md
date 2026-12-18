# Shyam Pattipu — portfolio

A fast static site: no build step, no framework, no server. Open `index.html` and it works.

```
index.html   layout and styles
data.js      ALL your content (projects, experience, skills, certifications, links)
app.js       renders data.js, the live GitHub list and the "Ask about me" assistant
assets/      photo and project screenshots (WebP)
```

## Add or change a project (2 minutes)

1. Open `data.js`.
2. Copy one block inside `projects: [ ... ]` and paste it where you want it to appear (order on the page = order in the file).
3. Change the fields:
   - Required: `id` (short, no spaces, used for links like `yoursite/#my-app`), `title`, `kicker`, `summary`, `points`, `stack`, `tags`, `code`
   - `tags` choose the filters: `rag`, `agents`, `web`, `ml`
   - `tone` picks the panel colour: `ink`, `lime`, `earth`, `sky`, `paper`
   - Optional: `live` (demo URL), `images` (put a screenshot in `assets/`), `metrics` (bars, values 0–100; `base` adds a baseline marker), `metricsNote`, `next` (what you'd change next)
4. Save and push. The page, the filters and the assistant all update.

## The AI assistant (free, no API key)
Typed questions go to a Cloudflare Worker (`worker/worker.js`, deployed as `portfolio-ask` at
https://portfolio-ask.shyampattipu.workers.dev). It reads `data.js` from the live site and answers
with Cloudflare Workers AI using only those facts. Free allowance: 10,000 "neurons" a day
(roughly 70–140 answers). Limits per visitor: 5 questions a minute, 40 a day.
If the AI is unavailable or the daily allowance runs out, the built-in assistant in `app.js` answers instead.
- Update facts: edit `data.js` and push. The AI picks it up within about 10 minutes.
- Change the code: Cloudflare dashboard → Workers & Pages → portfolio-ask → Edit code → paste `worker/worker.js` → Deploy.
- Turn the AI off: set `ai: { endpoint: "" }` in `data.js`.
- Optional Groq backup: add a secret named `GROQ_API_KEY` in the Worker's Settings → Variables and Secrets. Never put a key in this repo.

## Teach the assistant new answers
In `data.js`, add to `faq`: `match` is a list of words visitors might type, `answer` is the reply. Example: notice period, salary, a new certification. The assistant only answers from this file, so keep it true.

## Update your resume
Upload the new PDF to `assets/` with the same name, `Shyam_Pattipu_Resume.pdf` (or change `resume` in `data.js`). That's all.
The Resume button opens it on the page itself: visitors can read it, zoom, download it, copy a link (`/#resume` opens the resume directly) or open the PDF in a new tab. The preview is drawn from the PDF every time, so it never goes out of date. The viewer uses pdf.js from `assets/vendor/pdfjs/`, which only loads when someone opens or hovers over the resume.

## Hide a repository
Add its exact name to `hideRepos` in `data.js` (the birthday page is hidden this way).

**No-code way:** on GitHub, open any repository, click the gear next to *About*, and add the topic `portfolio`. It appears pinned first in *More on GitHub* on the live site. New repositories show up there on their own.

Tip: fill in the *About* description on your GitHub repos. Two of them still describe older versions (Customer_support_Chatbot says TensorFlow; Chat_App says MySQL) — the site reads those descriptions live.

## Put it online for free, permanently — GitHub Pages (recommended)

You already use GitHub, it's free for public repos, and the address never expires.

1. On GitHub, create a **public** repository named exactly **`Shyam2119.github.io`**.
2. Upload everything in this folder (keep the `assets` folder), or push with git:
   ```bash
   git init && git add . && git commit -m "Portfolio"
   git branch -M main
   git remote add origin https://github.com/Shyam2119/Shyam2119.github.io.git
   git push -u origin main
   ```
3. Repository → **Settings → Pages** → *Source: Deploy from a branch* → *main* / *(root)* → Save.
4. In a minute or two the site is live at **https://shyam2119.github.io**.
5. Updating later = edit `data.js`, commit, push. Changes go live in a few minutes.

Optional: buy a domain (e.g. `shyampattipu.dev`) and add it under Settings → Pages → Custom domain.

### Alternatives (also free)
- **Cloudflare Pages** — connect the same repo; generous free bandwidth and fast in India.
- **Vercel** or **Netlify** — "Import project" from GitHub, no settings needed (framework: *Other*, no build command).

## Notes
- The "Ask about me" assistant (Ctrl K or /) runs entirely in the browser and only answers from `data.js`. No API key, no cost, never goes down.
- If GitHub's API can't be reached, the repository list falls back to the saved `reposSnapshot` in `data.js`.
- Respects dark mode, reduced motion, keyboard navigation and screen readers.
