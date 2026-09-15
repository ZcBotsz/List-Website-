/* =============================================================
   SITE DATA  —  this is the only file you normally need to edit.
   Brand, contacts, categories, catalogue, FAQ.
   ============================================================= */

window.SITE = {
  /* ---------- 1. BRAND (replace everything in this block) ---------- */
  brand: "StudyBoard",
  brandShort: "SB",
  tagline: "The open learning library",
  subline: "Hand-picked free & original courses — no spam, no fake ‘₹99 lifetime deal’.",
  domain: "studyboard.example.com", // used by manifest + share text
  launchYear: 2026,

  /* ---------- 2. CONTACTS / CHECKOUT HANDOFF ---------- */
  telegram: "studyboard_chat", // without the @ — used as https://t.me/<handle>
  telegramChannel: "studyboard", // announcement channel for the broadcast banner
  whatsapp: "919000000000", // country code + number, digits only
  email: "hello@studyboard.example.com",
  legalEmail: "legal@studyboard.example.com", // copyright / takedown contact
  /**
   * Where the "Checkout" button sends people.
   *  mode: "telegram" -> opens a t.me deep link with the cart pre-filled
   *  mode: "link"     -> opens payLink (Razorpay / Stripe / Instamojo payment page)
   *  mode: "upi"      -> shows a UPI collect request (vpa + name) in the modal
   */
  checkout: { mode: "telegram", payLink: "", upiVpa: "", upiName: "" },

  /* ---------- 3. MISC FLAGS ---------- */
  currency: "₹",
  adminEnabled: true,
  adminPasscode: "demo123", // ⚠ cosmetic only — see README before relying on it
  installPrompt: true, // PWA "add to home screen" flow
  bootScreen: true, // short loading splash with real counts

  /* ---------- 4. CATEGORIES ---------- */
  categories: [
    { id: "tech",       name: "Coding & Web Dev",     icon: "💻" },
    { id: "ai",         name: "AI & Data Science",    icon: "🤖" },
    { id: "design",     name: "Design & Media",       icon: "🎨" },
    { id: "business",   name: "Business & Finance",   icon: "📈" },
    { id: "languages",  name: "Languages",            icon: "🗣️" },
    { id: "science",    name: "Science & Math",       icon: "🔬" },
    { id: "wellness",   name: "Health & Mindset",     icon: "🧠" },
    { id: "arts",       name: "Arts & Culture",       icon: "🏛️" },
    { id: "originals",  name: "Our Originals",        icon: "⭐" },
  ],

  /* ---------- 5. THE CATALOGUE ----------
     price: 0  => listed as FREE, button opens the official source in a new tab
     price: >0 => your own/licensed product, gets a price tag + add-to-cart

     Fields: id, title, author, cat, price, rating, reviews, hours, level, url,
             tags[], badge ("NEW" | "TOP" | "EDITOR" | ""), note (optional)
     ------------------------------------------------ */
  courses: [
    /* ---------------- Coding & Web Dev ---------------- */
    { id: "cs50x", title: "CS50x: Introduction to Computer Science", author: "Harvard University", cat: "tech", price: 0, rating: 4.9, reviews: 41200, hours: 100, level: "Beginner", url: "https://cs50.harvard.edu/x/", tags: ["C", "Algorithms", "SQL", "JS"], badge: "TOP" },
    { id: "cs50p", title: "CS50P: Introduction to Programming with Python", author: "Harvard University", cat: "tech", price: 0, rating: 4.9, reviews: 12800, hours: 60, level: "Beginner", url: "https://cs50.harvard.edu/python/", tags: ["Python", "Testing", "Regex"], badge: "TOP" },
    { id: "cs50w", title: "CS50W: Web Programming with Python & Django", author: "Harvard University", cat: "tech", price: 0, rating: 4.8, reviews: 6100, hours: 80, level: "Intermediate", url: "https://cs50.harvard.edu/web/", tags: ["Django", "SQL", "CI/CD"] },
    { id: "fso", title: "Full Stack Open: React, Node, GraphQL", author: "University of Helsinki", cat: "tech", price: 0, rating: 4.9, reviews: 18400, hours: 300, level: "Intermediate", url: "https://fullstackopen.com/en/", tags: ["React", "Node", "GraphQL", "Docker"], badge: "EDITOR" },
    { id: "fcc-rwd", title: "Responsive Web Design (300 h certification)", author: "freeCodeCamp", cat: "tech", price: 0, rating: 4.7, reviews: 25600, hours: 300, level: "Beginner", url: "https://www.freecodecamp.org/learn/2022/responsive-web-design/", tags: ["HTML", "CSS", "a11y"] },
    { id: "fcc-js", title: "JavaScript Algorithms & Data Structures", author: "freeCodeCamp", cat: "tech", price: 0, rating: 4.7, reviews: 19800, hours: 300, level: "Intermediate", url: "https://www.freecodecamp.org/learn/javascript-algorithms-and-data-structures-v8/", tags: ["JS", "OOP", "FP"] },
    { id: "odin", title: "The Odin Project: Full-Stack Path", author: "Community OSS", cat: "tech", price: 0, rating: 4.8, reviews: 9400, hours: 400, level: "Beginner", url: "https://www.theodinproject.com/", tags: ["Git", "Ruby", "React"], badge: "EDITOR" },
    { id: "rust", title: "The Rust Programming Language (free book)", author: "Rust Core Team", cat: "tech", price: 0, rating: 4.8, reviews: 5200, hours: 40, level: "Intermediate", url: "https://doc.rust-lang.org/book/", tags: ["Rust", "Memory", "Ownership"] },
    { id: "eloquent", title: "Eloquent JavaScript, 3rd Edition", author: "Marijn Haverbeke", cat: "tech", price: 0, rating: 4.6, reviews: 4100, hours: 35, level: "Beginner", url: "https://eloquentjavascript.net/", tags: ["JS", "DOM", "Canvas"] },
    { id: "mdn", title: "MDN Learn: Web Development Curriculum", author: "Mozilla", cat: "tech", price: 0, rating: 4.7, reviews: 7600, hours: 60, level: "Beginner", url: "https://developer.mozilla.org/en-US/docs/Learn_web_development", tags: ["HTML", "CSS", "HTTP"] },
    { id: "mslearn", title: "Microsoft Learn: Azure & .NET Paths", author: "Microsoft", cat: "tech", price: 0, rating: 4.6, reviews: 8900, hours: 90, level: "Intermediate", url: "https://learn.microsoft.com/en-us/training/", tags: ["C#", "Azure", "DevOps"] },
    { id: "exercism", title: "Exercism: 70 Language Tracks + Free Mentoring", author: "Exercism", cat: "tech", price: 0, rating: 4.8, reviews: 6700, hours: 120, level: "All levels", url: "https://exercism.org/", tags: ["Practice", "Mentoring", "CLI"], badge: "NEW" },
    { id: "gpy", title: "Google's Python Class", author: "Google", cat: "tech", price: 0, rating: 4.5, reviews: 5300, hours: 20, level: "Beginner", url: "https://developers.google.com/edu/python", tags: ["Python", "Scripts"] },
    { id: "opendsa", title: "OpenDSA: Visual Data Structures & Algorithms", author: "Virginia Tech", cat: "tech", price: 0, rating: 4.6, reviews: 3100, hours: 50, level: "Intermediate", url: "https://opendsa-server.cs.vt.edu/", tags: ["DSA", "Algorithms", "Viz"] },
    { id: "lfs101", title: "LFS101: Introduction to Linux", author: "The Linux Foundation", cat: "tech", price: 0, rating: 4.7, reviews: 11200, hours: 24, level: "Beginner", url: "https://training.linuxfoundation.org/free-linux-training/", tags: ["Linux", "Shell"] },

    /* ---------------- AI & Data Science ---------------- */
    { id: "fastai", title: "Practical Deep Learning for Coders", author: "fast.ai", cat: "ai", price: 0, rating: 4.9, reviews: 14300, hours: 70, level: "Intermediate", url: "https://course.fast.ai/", tags: ["PyTorch", "Vision", "Top-down"], badge: "TOP" },
    { id: "mlcc", title: "Machine Learning Crash Course", author: "Google", cat: "ai", price: 0, rating: 4.7, reviews: 16900, hours: 15, level: "Beginner", url: "https://developers.google.com/machine-learning/crash-course", tags: ["ML basics", "Pandas", "TF"] },
    { id: "hf-llm", title: "LLM / NLP Course: Transformers end-to-end", author: "Hugging Face", cat: "ai", price: 0, rating: 4.8, reviews: 9800, hours: 30, level: "Intermediate", url: "https://huggingface.co/learn/llm-course", tags: ["Transformers", "NLP", "Finetune"], badge: "NEW" },
    { id: "mit6s191", title: "6.S191: Introduction to Deep Learning", author: "MIT CSAIL", cat: "ai", price: 0, rating: 4.8, reviews: 4200, hours: 24, level: "Intermediate", url: "https://introtodeeplearning.com/", tags: ["Deep Learning", "Keras"] },
    { id: "kaggle-learn", title: "Kaggle Learn Micro-Courses (Python → DL)", author: "Kaggle", cat: "ai", price: 0, rating: 4.6, reviews: 12100, hours: 40, level: "Beginner", url: "https://www.kaggle.com/learn", tags: ["Pandas", "ML", "Notebooks"] },
    { id: "d2l", title: "Dive into Deep Learning (open textbook + code)", author: "Zhang, Lipton, Li, Smola", cat: "ai", price: 0, rating: 4.8, reviews: 3600, hours: 90, level: "Advanced", url: "https://d2l.ai/", tags: ["Math", "PyTorch", "Research"] },
    { id: "seeing-theory", title: "Seeing Theory: Visual Probability & Statistics", author: "Brown University", cat: "ai", price: 0, rating: 4.7, reviews: 2400, hours: 10, level: "Beginner", url: "https://seeing-theory.brown.edu/", tags: ["Statistics", "Probability"] },
    { id: "swayam", title: "SWAYAM / NPTEL: 10,000+ IIT & IIM Courses", author: "Govt. of India", cat: "ai", price: 0, rating: 4.5, reviews: 21000, hours: 120, level: "All levels", url: "https://swayam.gov.in/", tags: ["Engineering", "Credit", "India"] },

    /* ---------------- Design & Media ---------------- */
    { id: "figma", title: "Learn Design: UI/UX Fundamentals Library", author: "Figma", cat: "design", price: 0, rating: 4.6, reviews: 5400, hours: 18, level: "Beginner", url: "https://www.figma.com/resources/learn-design/", tags: ["UI", "UX", "Figma"] },
    { id: "blender", title: "Blender: Official Tutorials & Manual", author: "Blender Foundation", cat: "design", price: 0, rating: 4.8, reviews: 8700, hours: 45, level: "Beginner", url: "https://www.blender.org/support/tutorials/", tags: ["3D", "Modelling", "Cycles"] },
    { id: "gimp", title: "GIMP Essentials: Photo Editing Without a Subscription", author: "GIMP Team", cat: "design", price: 0, rating: 4.4, reviews: 3200, hours: 14, level: "Beginner", url: "https://docs.gimp.org/2.10/en/", tags: ["Photo", "Layers"] },
    { id: "inkscape", title: "Inkscape: Vector Graphics & Logo Work", author: "Inkscape Project", cat: "design", price: 0, rating: 4.4, reviews: 2100, hours: 12, level: "Beginner", url: "https://wiki.inkscape.org/wiki/Tutorials", tags: ["SVG", "Vectors"] },
    { id: "resolve", title: "DaVinci Resolve Official Training (free)", author: "Blackmagic Design", cat: "design", price: 0, rating: 4.8, reviews: 6600, hours: 30, level: "Intermediate", url: "https://www.blackmagicdesign.com/products/davinciresolve/training", tags: ["Editing", "Colour", "Fairlight"], badge: "TOP" },
    { id: "audacity", title: "Audio Editing & Podcasting with Audacity", author: "Audacity Team", cat: "design", price: 0, rating: 4.3, reviews: 1500, hours: 8, level: "Beginner", url: "https://manual.audacityteam.org/", tags: ["Audio", "Podcast"] },
    { id: "canva", title: "Canva Design School: Graphics for Non-Designers", author: "Canva", cat: "design", price: 0, rating: 4.4, reviews: 7300, hours: 10, level: "Beginner", url: "https://www.canva.com/learn/", tags: ["Social", "Branding"] },

    /* ---------------- Business & Finance ---------------- */
    { id: "ka-finance", title: "Economics, Finance & Capital Markets", author: "Khan Academy", cat: "business", price: 0, rating: 4.7, reviews: 13400, hours: 40, level: "Beginner", url: "https://www.khanacademy.org/economics-finance-domain", tags: ["Economics", "Accounting"] },
    { id: "investor", title: "Introduction to Investing (unbiased, SEC)", author: "U.S. SEC", cat: "business", price: 0, rating: 4.5, reviews: 2900, hours: 8, level: "Beginner", url: "https://www.investor.gov/introduction-investing", tags: ["Stocks", "Risk", "Scam-safe"] },
    { id: "ocw-sloan", title: "MIT OCW: Management & Finance (Sloan)", author: "MIT OpenCourseWare", cat: "business", price: 0, rating: 4.7, reviews: 5100, hours: 90, level: "Advanced", url: "https://ocw.mit.edu/courses/sloan-school-of-management/", tags: ["Strategy", "Finance"] },
    { id: "smallbiz", title: "Startup Basics: GST, Invoicing & Compliance (India)", author: "StudyBoard Originals", cat: "business", price: 1499, rating: 4.8, reviews: 142, hours: 6, level: "Beginner", url: "", tags: ["India", "GST", "Taxes"], badge: "NEW", note: "REPLACE ME — sample of your own paid product." },

    /* ---------------- Languages ---------------- */
    { id: "nicosweg", title: "Nicos Weg: Learn German A1 → B1", author: "Deutsche Welle", cat: "languages", price: 0, rating: 4.7, reviews: 8800, hours: 100, level: "Beginner", url: "https://learngerman.dw.com/en/overview", tags: ["German", "Video", "A1-B1"] },
    { id: "fsi", title: "FSI Public-Domain Language Courses (40+)", author: "U.S. Foreign Service Inst.", cat: "languages", price: 0, rating: 4.3, reviews: 1700, hours: 120, level: "All levels", url: "https://www.fsi-language-courses.org/", tags: ["Audio", "Public domain"] },
    { id: "librelingo", title: "LibreLingo: Open-Source Language Learning", author: "LibreLingo", cat: "languages", price: 0, rating: 4.2, reviews: 900, hours: 40, level: "Beginner", url: "https://librelingo.app/", tags: ["Spanish", "OSS"] },
    { id: "tatoeba", title: "Tatoeba: 12M Example Sentences for Immersion", author: "Tatoeba Community", cat: "languages", price: 0, rating: 4.5, reviews: 1300, hours: 20, level: "All levels", url: "https://tatoeba.org/", tags: ["Vocab", "Sentences"] },

    /* ---------------- Science & Math ---------------- */
    { id: "ka-sci", title: "High-School & Early College Science", author: "Khan Academy", cat: "science", price: 0, rating: 4.7, reviews: 17800, hours: 80, level: "Beginner", url: "https://www.khanacademy.org/science", tags: ["Physics", "Chem", "Bio"] },
    { id: "ocw", title: "MIT OpenCourseWare: 2,500 Full Syllabi", author: "MIT", cat: "science", price: 0, rating: 4.8, reviews: 22400, hours: 200, level: "All levels", url: "https://ocw.mit.edu/courses/", tags: ["Engineering", "Math", "PSet"] },
    { id: "phet", title: "PhET Interactive Simulations", author: "University of Colorado", cat: "science", price: 0, rating: 4.8, reviews: 9100, hours: 10, level: "Beginner", url: "https://phet.colorado.edu/", tags: ["Sims", "Physics"] },
    { id: "gutenberg-sci", title: "Primary Science Texts (public domain)", author: "Project Gutenberg", cat: "science", price: 0, rating: 4.4, reviews: 700, hours: 60, level: "Advanced", url: "https://www.gutenberg.org/ebooks/search/?query=history+of+science", tags: ["Reading", "History"] },

    /* ---------------- Health & Mindset ---------------- */
    { id: "wellbeing", title: "The Science of Well-Being (Yale)", author: "Paul Bloom · Coursera", cat: "wellness", price: 0, rating: 4.9, reviews: 28900, hours: 20, level: "Beginner", url: "https://www.coursera.org/learn/the-science-of-well-being", tags: ["Psychology", "Habits"], badge: "TOP" },
    { id: "lhl", title: "Learning How to Learn", author: "Barbara Oakley · Coursera", cat: "wellness", price: 0, rating: 4.8, reviews: 34200, hours: 12, level: "Beginner", url: "https://www.coursera.org/learn/learning-how-to-learn", tags: ["Study skills", "Focus"] },
    { id: "hbb", title: "Human Behavioral Biology", author: "Robert Sapolsky · Yale", cat: "wellness", price: 0, rating: 4.9, reviews: 6800, hours: 36, level: "Intermediate", url: "https://oyc.yale.edu/psychology/psyc-150", tags: ["Biology", "Behaviour"] },
    { id: "nhlbi", title: "Physical Activity: Guidelines & Safety", author: "NIH / NHLBI", cat: "wellness", price: 0, rating: 4.3, reviews: 800, hours: 4, level: "Beginner", url: "https://www.nhlbi.nih.gov/health/physical-activity", tags: ["Fitness", "Health"] },

    /* ---------------- Arts & Culture ---------------- */
    { id: "smarthistory", title: "Smarthistory: Art History from A to Z", author: "Khan Academy", cat: "arts", price: 0, rating: 4.8, reviews: 3900, hours: 40, level: "Beginner", url: "https://smarthistory.org/", tags: ["Art", "Museums"] },
    { id: "yale-arch", title: "Roman Architecture (Diana Kleiner)", author: "Yale Open Course", cat: "arts", price: 0, rating: 4.9, reviews: 2600, hours: 24, level: "Beginner", url: "https://oyc.yale.edu/classics/clsc-088", tags: ["History", "Architecture"] },
    { id: "librivox", title: "LibriVox: 60k Public-Domain Audiobooks", author: "LibriVox", cat: "arts", price: 0, rating: 4.6, reviews: 5500, hours: 500, level: "All levels", url: "https://librivox.org/", tags: ["Audiobooks", "Classics"] },

    /* ---------------- Our Originals (paid, yours) ---------------- */
    { id: "own-dsa", title: "DSA Interview Sprint — 6 Weeks Live", author: "StudyBoard Originals", cat: "originals", price: 4999, rating: 4.9, reviews: 213, hours: 48, level: "Intermediate", url: "", tags: ["Live", "Mock interviews", "Notes"], badge: "NEW", note: "REPLACE ME — your own cohort." },
    { id: "own-ai", title: "Build & Ship an AI Assistant (project track)", author: "StudyBoard Originals", cat: "originals", price: 3499, rating: 4.8, reviews: 96, hours: 30, level: "Intermediate", url: "", tags: ["LLMs", "RAG", "Deploy"], badge: "NEW", note: "REPLACE ME — your own cohort." },
    { id: "own-jobs", title: "Resume + Portfolio Teardown Pack", author: "StudyBoard Originals", cat: "originals", price: 999, rating: 4.7, reviews: 58, hours: 5, level: "Beginner", url: "", tags: ["Career", "Templates"], note: "REPLACE ME — your own product." },
  ],

  /* ---------- 6. FAQ ---------- */
  faqs: [
    {
      q: "Is everything on this site free?",
      a: "Anything marked <b>FREE</b> links straight to the publisher's own official page (Harvard, MIT, Google, freeCodeCamp, Blender…). No files are hosted or resold by us. The small <b>Our Originals</b> section is the only thing we sell — it is content we made ourselves.",
    },
    {
      q: "Why is there no ₹299 ‘premium course bundle’ catalogue?",
      a: "Because it can't be done legally. Bundling other creators' paid courses — even a single one — without a licence is copyright infringement, and payment processors and hosting providers shut stores down when rights-holders complain. This catalogue is built to survive DMCA review instead of hiding from it.",
    },
    {
      q: "So how do I get paid courses here?",
      a: "Three legal routes: (1) buy our own originals through the cart; (2) list your course as a partner — we link out to <i>your</i> checkout and you keep control; (3) join an affiliate programme (Udemy, Coursera, Skillshare, Gumroad) so we earn a commission on the creator's own price. Say the word and we'll wire the affiliate variant in.",
    },
    {
      q: "What do I get when I buy an original?",
      a: "A payment link, then your own login to the player with downloadable notes and PDFs, plus a private Telegram community. Lifetime access to the version you bought, including updates for 12 months.",
    },
    {
      q: "Can I share the files I bought?",
      a: "No — one licence per person. Re-uploading course material is what killed a lot of the 'course list' stores you've seen, and it's how creators get driven out of publishing free content in the first place.",
    },
    {
      q: "Refunds?",
      a: "14 days, no questions asked, on anything we produced ourselves. Email <a href='mailto:{{EMAIL}}'>{{EMAIL}}</a> with your order ID.",
    },
    {
      q: "I'm a creator and my course is being leaked elsewhere.",
      a: "We don't list third-party paid content, but if you find a mirror of your work anywhere, write to <a href='mailto:{{LEGALEMAIL}}'>{{LEGALEMAIL}}</a> with the link and proof of ownership — we respond within 48 hours and help with takedown templates.",
    },
    {
      q: "Do you track me?",
      a: "No third-party cookies, no IP geolocation, no ad pixels. The admin dashboard counts anonymised interactions inside your own browser's localStorage so the site works offline and stays yours.",
    },
  ],
};
