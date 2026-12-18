/* =====================================================================
   PORTFOLIO CONTENT — the only file you need to edit.
   ---------------------------------------------------------------------
   Add a project: copy one block inside `projects`, change the text,
   drop a screenshot in /assets, save. The page, the filters and the
   "Ask about me" assistant (Ctrl+K) all pick it up automatically.
   Only id, title, summary, points, stack, tags and code are required;
   live, images, metrics and next (what you'd change next) are optional.

   Even easier: on GitHub, add the topic "portfolio" to any public repo.
   It then shows up first in "More on GitHub" on the live site,
   with no edit here at all.
   ===================================================================== */

window.PORTFOLIO = {
  name: "Shyam Pattipu",
  nameTelugu: "", // optional: your name in Telugu script, shown next to your name
  role: "AI & full-stack developer",
  location: "Vijayawada, Andhra Pradesh, India",
  availability: "Open to roles across India and remote",
  workPrefs: {
    cities: ["Hyderabad", "Bengaluru", "Chennai", "Pune", "Mumbai", "Delhi NCR", "Noida", "Visakhapatnam"],
    employment: "full-time", noticePeriod: "immediately available", remote: "open to remote roles worldwide",
    modes: "on-site, hybrid or remote"
  },
  spokenLanguages: ["Telugu (native, including script)", "English (professional)"],
  photo: "assets/shyam.webp",
  email: "shyampattipu@gmail.com",
  github: "Shyam2119",
  linkedin: "https://www.linkedin.com/in/shyam-pattipu",
  resume: "assets/Shyam_Pattipu_Resume.pdf", // set to "" to hide the Resume button
  /* Extra profiles shown in Contact. Add LeetCode, Kaggle, Hugging Face etc. here
     once they have real activity: { label: "LeetCode", url: "https://leetcode.com/u/you/" } */
  profiles: [
    { label: "HackerRank", url: "https://www.hackerrank.com/profile/shyampattipu", note: "Python and SQL badges, verified Python (Basic) and SQL (Basic) certificates" }
  ],

  headline: "I build AI that cites its sources, and the apps around it.",
  intro:
    "B.Tech in Computer Science (AI & ML) from NRI Institute of Technology, 2026. " +
    "I build retrieval systems, agents and full-stack web apps with Python, LangChain and React, " +
    "and I measure them on held-out data before I call them done.",

  focus: [
    { label: "RAG systems", note: "Hybrid search, cited answers, OCR", filter: "rag" },
    { label: "AI agents", note: "LangGraph, MCP tools, evaluation", filter: "agents" },
    { label: "Full-stack apps", note: "React, Next.js, Flask, FastAPI", filter: "web" },
    { label: "Applied ML", note: "Classifiers, fine-tuning, metrics", filter: "ml" }
  ],

  /* Featured projects. `tags` drive the filters: rag, agents, web, ml.
     `tone` picks the colour of the left panel: ink, lime, earth, sky, paper.
     `metrics` (optional) draws the bars: value is a percentage 0–100,
     `base` (optional) draws a faint marker for a baseline to beat.     */
  projects: [
    {
      id: "doc-intel",
      aliases: ["doc intel", "document intelligence", "welfare", "scheme", "eligibility", "telugu documents", "ocr project"],
      title: "Document Intelligence Assistant",
      kicker: "RAG · OCR · Agents",
      tone: "ink",
      tags: ["rag", "agents", "ml"],
      year: "2026",
      summary:
        "Ask questions about government welfare-scheme documents in Telugu or English and get answers that cite the exact page. Scanned PDFs are read with OCR, and an agent checks eligibility rule by rule.",
      points: [
        "Hybrid retrieval: BM25 for exact amounts and names plus vector search, merged with Reciprocal Rank Fusion",
        "Every fact carries a [n] citation to a file and page; weak evidence gets “not found” instead of a guess",
        "LangGraph eligibility agent whose verdicts come from rules in code, so they repeat",
        "FastAPI service, MCP server for other agents, Docker, CI quality gates, QLoRA fine-tuning comparison"
      ],
      stack: ["Python", "FastAPI", "LangGraph", "Tesseract OCR", "BM25 + vectors", "MCP", "QLoRA", "Docker"],
      metricsNote: "Fictional demo corpus, 39 questions, extractive baseline",
      metrics: [
        { label: "Retrieval hit@5", value: 93.5 },
        { label: "Citation accuracy", value: 86.7 },
        { label: "Answer accuracy", value: 67.7 },
        { label: "Eligibility agent, 100 cases", value: 100 }
      ],
      images: [
        { src: "assets/docintel-ask.webp", alt: "Asking about a hostel allowance; the answer cites page 2 of the scholarship PDF" },
        { src: "assets/docintel-eligibility.webp", alt: "Eligibility check listing each scheme as eligible, not eligible or need info, with the rule and page behind each" }
      ],
      next: "Run the evaluation on real scheme PDFs with tables, two columns and stamps, and finish the GPU fine-tune comparison. The baseline still refuses only half of the near-miss questions.",
      code: "https://github.com/Shyam2119/doc-intel-assistant",
      live: ""
    },
    {
      id: "support-bot",
      aliases: ["chatbot", "chat bot", "support bot", "customer support", "intent classifier"],
      title: "Customer Support Chatbot",
      kicker: "NLP · Classification",
      tone: "lime",
      tags: ["ml", "web"],
      year: "2026",
      summary:
        "A support bot for a fictional electronics store. It recognises 18 intents, pulls out order numbers, emails and amounts, notices frustration, and hands anything it doesn't know to Gemini. Every chat feeds an analytics dashboard.",
      points: [
        "TF-IDF (word + character n-grams) with logistic regression; small enough for a free 512 MB instance",
        "Unknown-message threshold chosen on a dev set, so the bot asks to rephrase instead of guessing",
        "Evaluated on 123 messages it never saw in training, 15 of them out of scope",
        "58 tests including an accuracy gate; deployed on Render"
      ],
      stack: ["Python", "Flask", "scikit-learn", "SQLite", "Gemini API", "Chart.js"],
      metricsNote: "Held-out test set of 123 messages. Faint marker: the old keyword matcher",
      metrics: [
        { label: "In-scope accuracy", value: 86.1, base: 49.1 },
        { label: "Macro F1", value: 90.2, base: 51.6 },
        { label: "Out-of-scope rejected", value: 86.7, base: 80.0 }
      ],
      images: [{ src: "assets/support-bot.webp", alt: "Chat window: the bot detects the intent, extracts an order number and shows response time and sentiment" }],
      next: "Log low-confidence messages from real users and label them. Very short questions and messages that mix two intents still trip it.",
      code: "https://github.com/Shyam2119/Customer_support_Chatbot",
      live: ""
    },
    {
      id: "nexus-chat",
      aliases: ["nexus", "chat app", "chat application", "messaging app", "real-time chat", "realtime chat"],
      title: "Nexus Chat",
      kicker: "Real-time web",
      tone: "earth",
      tags: ["web"],
      year: "2026",
      summary:
        "A full-stack messaging app with private DMs and group rooms, read receipts, typing indicators, reactions, replies, search and desktop notifications, all over WebSockets.",
      points: [
        "Flask-SocketIO backend with JWT access and refresh tokens and automatic refresh on 401",
        "React 18 front end with context-based state for auth, socket lifecycle and chat",
        "13 pytest tests cover auth, socket delivery, permissions and a UTC timestamp regression",
        "Render blueprint provisions the web service, static site and PostgreSQL in one file"
      ],
      stack: ["React", "Flask-SocketIO", "PostgreSQL", "JWT", "pytest", "GitHub Actions"],
      metrics: [],
      images: [{ src: "assets/nexus-chat.webp", alt: "Two users chatting live in the #general room with read receipts" }],
      next: "Put a permanent demo online. Render's free PostgreSQL expires after 30 days, so the database needs a longer-lived home first.",
      code: "https://github.com/Shyam2119/Chat_App",
      live: ""
    },
    {
      id: "graphrag",
      aliases: ["graphrag", "graph rag", "reddit", "knowledge graph"],
      title: "GraphRAG over Reddit",
      kicker: "Knowledge graphs",
      tone: "sky",
      tags: ["rag", "ml"],
      year: "2026",
      summary:
        "Turns time-series Reddit discussions into a temporal knowledge graph plus a vector index, so analysts can ask questions that span time, influence and meaning, with answers that cite posts, authors and timestamps.",
      points: [
        "Query parser routes each question as semantic, graph, hybrid or temporal",
        "Graph traversal and vector search merged with weighted Reciprocal Rank Fusion",
        "Swappable stores (Neo4j or NetworkX, ChromaDB or in-memory) and LLMs (Gemini, OpenAI, Groq)",
        "Zero-config demo mode that runs with no keys"
      ],
      stack: ["Python", "Neo4j", "ChromaDB", "LLM extraction", "RRF"],
      metrics: [],
      images: [],
      next: "Measure retrieval quality on a labelled question set and publish the numbers; the repo has none yet.",
      code: "https://github.com/Shyam2119/GraphRag_AI",
      live: ""
    },
    {
      id: "resume-screener",
      aliases: ["resume screener", "screener", "resume analyser", "resume analyzer"],
      title: "Resume Screener",
      kicker: "AI product",
      tone: "paper",
      tags: ["web", "ml"],
      year: "2026",
      summary:
        "Compares a resume with a job description and shows matched, missing and bonus skills with a fit verdict and three reasons. Falls back to rule-based matching when Gemini is unavailable.",
      points: [
        "Next.js 15 front end on Vercel, Django REST API on Render",
        "PDF and DOCX upload; results shareable by URL with nothing stored on a server",
        "One combined Gemini call for skills and verdict to save free-tier quota"
      ],
      stack: ["Next.js", "TypeScript", "Django REST", "Gemini API", "Docker"],
      metrics: [],
      images: [{ src: "assets/resume-screener.webp", alt: "Resume Screener home with resume and job description inputs" }],
      next: "Score the verdicts against hand-labelled resume and job pairs to see how often the fallback disagrees with Gemini.",
      code: "https://github.com/Shyam2119/Resume_Screener",
      live: "https://resume-screener-drab.vercel.app"
    },
    {
      id: "talentflow",
      aliases: ["talentflow", "talent flow", "job board", "job portal"],
      title: "TalentFlow job board",
      kicker: "Full-stack",
      tone: "ink",
      tags: ["web"],
      year: "2026",
      summary:
        "A job board with 10+ URL-synced filters, applications saved to PostgreSQL with live counts, a post-a-job form and a recruiter dashboard.",
      points: [
        "Next.js App Router route handlers over Prisma and Neon serverless PostgreSQL",
        "Bookmarks per anonymous session, persistent seeker profile, company directory",
        "SEO metadata, dark and light themes, CI on GitHub Actions, deployed on Vercel"
      ],
      stack: ["Next.js", "TypeScript", "Prisma", "PostgreSQL", "Tailwind"],
      metrics: [],
      images: [{ src: "assets/talentflow.webp", alt: "TalentFlow home page with job search" }],
      next: "Add accounts so applications and saved jobs follow a person across devices instead of one browser session.",
      code: "https://github.com/Shyam2119/Job-Board",
      live: "https://job-board-jet-delta.vercel.app"
    }
  ],

  experience: [
    {
      role: "Data Annotation Specialist",
      org: "Atlas Capture",
      when: "Jan – Aug 2026",
      text: "Labelled AI training data to project guidelines and a consistent taxonomy, reviewed items for accuracy, and flagged unclear samples instead of guessing, at high task volumes."
    },
    {
      role: "AI & Data Analytics Intern (Green Skills)",
      org: "Edunet Foundation · AICTE · Shell India",
      when: "Jan – Feb 2025",
      text: "Four-week Skills4Future internship applying Python, data visualisation and AI analytics to sustainability use cases."
    },
    {
      role: "Generative AI Intern",
      org: "Codegnan IT Solutions · APSCHE",
      when: "May – Jul 2024",
      text: "Built RAG pipelines that ingest, chunk and embed custom documents, fine-tuned text generation models for domain tasks, and served them through Flask."
    },
    {
      role: "AI / ML Engineer Intern",
      org: "Slash Mark IT Solutions · AICTE",
      when: "Feb – Jun 2024",
      text: "Built a real-time object detection pipeline with OpenCV and TensorFlow at 85%+ accuracy, and exposed trained models through REST APIs."
    }
  ],

  education: {
    degree: "B.Tech, Computer Science (AI & ML)",
    school: "NRI Institute of Technology, Vijayawada (JNTU Kakinada)",
    when: "2022 – 2026",
    grade: "CGPA 8.0"
  },

  skills: [
    { group: "AI & ML", items: ["RAG", "LangChain", "LangGraph", "FAISS", "ChromaDB", "Hugging Face", "scikit-learn", "TensorFlow", "QLoRA", "OCR", "MCP", "Gemini API", "Evaluation"] },
    { group: "Web", items: ["React", "Next.js", "Node.js", "Express", "MongoDB", "Flask", "FastAPI", "Django", "Socket.IO", "Prisma"] },
    { group: "Data & annotation", items: ["Data labelling", "Quality review", "Guideline adherence", "Telugu script and Unicode text", "Document layout and reading order"] },
    { group: "Languages & data", items: ["Python", "JavaScript", "TypeScript", "SQL", "Java", "PostgreSQL", "MySQL", "SQLite", "Neo4j"] },
    { group: "Ship it", items: ["Docker", "GitHub Actions", "pytest", "Vercel", "Render", "Figma"] }
  ],

  certifications: [
    { name: "Data Analytics Job Simulation", by: "Deloitte (Forage)", year: "2025" },
    { name: "Full Stack React", by: "Infosys Springboard", year: "2025" },
    { name: "Data Science, Digital Skills Readiness", by: "Wipro TalentNext", year: "2025" },
    { name: "Gemini Certified University Student", by: "Google for Education", year: "2025" },
    { name: "OpenCV Bootcamp, scored 100%", by: "OpenCV University", year: "2025" },
    { name: "Unleashing the Power of AI Agents", by: "IBM SkillsBuild", year: "2025" },
    { name: "Introduction to Quantum Computing (Qiskit)", by: "NPTEL · IIT Madras", year: "2026" },
    { name: "Finetuning Large Language Models", by: "DeepLearning.AI", year: "2024" },
    { name: "Navigating LLMs: Fundamentals & Techniques", by: "SAP", year: "2024" },
    { name: "Salesforce Certified AI Associate", by: "Salesforce", year: "2024" },
    { name: "Career Essentials in Generative AI", by: "Microsoft & LinkedIn", year: "2024" },
    { name: "Generative AI Fundamentals", by: "Databricks", year: "2024" },
    { name: "Natural Language Processing", by: "Great Learning", year: "2024" },
    { name: "Introduction to Internet of Things", by: "NPTEL · IIT Kharagpur", year: "2024" },
    { name: "SQL (Basic), 5-star SQL badge", by: "HackerRank", year: "2024" },
    { name: "Python (Basic)", by: "HackerRank", year: "2024" }
  ],

  /* AI answers (optional). The address of your Cloudflare Worker. Leave "" to use only
     the built-in assistant. The Groq key is NOT here: it lives only in the Worker. */
  ai: { endpoint: "https://portfolio-ask.shyampattipu.workers.dev/" },

  /* Answers for the "Ask about me" assistant. Add your own:
     `match` = words or phrases a visitor might type, `answer` = plain text. */
  faq: [
    { match: ["fresher", "years of experience", "how much experience", "how experienced", "experience level", "entry level", "junior"],
      answer: "He graduated with a B.Tech in 2026. His experience: eight months as a Data Annotation Specialist at Atlas Capture (Jan to Aug 2026), plus three internships in AI and generative AI between 2024 and 2025." },
    { match: ["notice period", "join", "joining", "start date", "when can he start", "available from", "immediate", "availability"],
      answer: "He's immediately available and actively applying, for full-time roles." },
    { match: ["salary", "ctc", "package", "stipend", "compensation", "pay"],
      answer: "Salary expectations aren't listed on the site. Email him to discuss." },
    { match: ["remote", "work from home", "wfh", "work remotely", "international", "abroad", "outside india", "overseas"],
      answer: "Yes. He's open to fully remote roles, including with companies outside India, as well as on-site or hybrid roles in any major Indian city." },
    { match: ["phone", "mobile", "call him", "whatsapp", "contact number"],
      answer: "His phone number is on his resume. Email is the quickest way to reach him." },
    { match: ["open source", "contribution", "contributions"],
      answer: "His public work is all on GitHub, including the projects on this page. External open-source contributions aren't listed here." },
    { match: ["team", "worked alone", "solo", "team player", "collaborat"],
      answer: "The featured projects are his own builds. During internships and his annotation role he worked to shared guidelines, reviews and turnaround targets with a team." }
  ],

  /* Repositories to leave out of "More on GitHub" (exact names). */
  hideRepos: ["BirthDay"],

  /* Shown in "More on GitHub" when the live GitHub list can't load
     (offline, rate-limited, or a preview that blocks outside requests).
     On the hosted site the list comes from GitHub itself and stays current. */
  reposSnapshot: [
    { name: "doc-intel-assistant", description: "Cited Q&A over scanned Telugu and English welfare-scheme documents: OCR, hybrid RAG, LangGraph agent, MCP server.", language: "Python", homepage: "", pushed: "2026-11-19" },
    { name: "Chat_App", description: "Nexus Chat: real-time messaging with Flask-SocketIO, React and JWT auth.", language: "JavaScript", homepage: "", pushed: "2026-11-19" },
    { name: "Customer_support_Chatbot", description: "NLP support chatbot over 18 intents with an analytics dashboard.", language: "Python", homepage: "", pushed: "2026-11-19" },
    { name: "graphdb", description: "", language: "Python", homepage: "", pushed: "2026-08-21" },
    { name: "Job-Board", description: "TalentFlow: Next.js, Prisma and PostgreSQL job board with a recruiter dashboard.", language: "TypeScript", homepage: "https://job-board-jet-delta.vercel.app", pushed: "2026-07-25" },
    { name: "Resume_Screener", description: "AI resume screener: matched and missing skills plus a fit verdict.", language: "TypeScript", homepage: "https://resume-screener-drab.vercel.app", pushed: "2026-07-15" },
    { name: "GraphRag_AI", description: "Hybrid GraphRAG over time-series Reddit discussions.", language: "Python", homepage: "", pushed: "2026-07-13" },
    { name: "AI_DOC_QA", description: "DocMind: PDF question answering with cited answers and local models.", language: "Python", homepage: "https://ai-doc-qa-livid.vercel.app", pushed: "2026-07-10" },
    { name: "Employee_leave_management_System", description: "", language: "TypeScript", homepage: "", pushed: "2026-07-03" },
    { name: "EMS_Pro", description: "", language: "JavaScript", homepage: "https://ems-pro-alpha.vercel.app", pushed: "2026-07-01" },
    { name: "CRM_Tracker", description: "", language: "JavaScript", homepage: "https://crm-tracker-ruddy.vercel.app", pushed: "2026-06-22" },
    { name: "ShopVibe", description: "", language: "TypeScript", homepage: "", pushed: "2026-05-06" },
    { name: "Support_Ticket_System", description: "", language: "Python", homepage: "", pushed: "2026-03-11" },
    { name: "Gidy_Profile", description: "", language: "JavaScript", homepage: "", pushed: "2026-03-06" },
    { name: "Todo_Application", description: "", language: "JavaScript", homepage: "", pushed: "2026-02-17" },
    { name: "project-management-app", description: "", language: "JavaScript", homepage: "https://project-management-app-bice-eight.vercel.app", pushed: "2026-01-08" },
    { name: "usd-currency-converter", description: "Responsive USD converter in React and TypeScript with live exchange rates.", language: "TypeScript", homepage: "https://usd-currency-converter-sage.vercel.app", pushed: "2025-11-21" },
    { name: "Employee_Salary_Prediction", description: "", language: "", homepage: "", pushed: "2025-07-22" },
    { name: "Expense_Tracker", description: "Expense tracker to record, categorise and visualise income and spending.", language: "Python", homepage: "https://shyam2119-expense-tracker-expense-tracker-bz5xqt.streamlit.app/", pushed: "2025-06-04" },
    { name: "chatbot-app", description: "An AI-powered chatbot application deployed for real-time interactions.", language: "Python", homepage: "https://chatbot-app-ip76.onrender.com", pushed: "2025-05-30" },
    { name: "django_voting_system", description: "A simple voting system web app built with Django.", language: "Python", homepage: "https://django-voting-system-cu8u.onrender.com", pushed: "2025-05-30" }
  ]
};
