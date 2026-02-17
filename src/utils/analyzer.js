import { v4 as uuidv4 } from 'uuid';

/**
 * Keyword Dictionaries
 */
const SKILL_CATEGORIES = {
    "coreCS": ["dsa", "data structures", "algorithms", "oop", "dbms", "os", "operating systems", "networking", "computer networks", "system design", "distributed systems"],
    "languages": ["java", "python", "javascript", "typescript", "c++", "c#", "golang", "go", "ruby", "swift", "kotlin", "php", "rust"],
    "web": ["react", "next.js", "node", "node.js", "express", "html", "css", "rest", "graphql", "angular", "vue", "tailwind", "redux"],
    "data": ["sql", "mysql", "postgresql", "mongodb", "redis", "nosql", "elasticsearch", "kafka", "pandas", "spark", "hadoop", "oracle"],
    "cloud": ["aws", "azure", "gcp", "docker", "kubernetes", "jenkins", "ci/cd", "linux", "git", "terraform", "ansible"],
    "testing": ["selenium", "cypress", "playwright", "junit", "pytest", "jest", "mocha", "manual testing", "automation"]
};

// Fallback skills if none detected
const FALLBACK_SKILLS = ["Communication", "Problem solving", "Basic coding", "Projects"];

const KNOWN_ENTERPRISES = [
    "google", "amazon", "microsoft", "meta", "facebook", "apple", "netflix",
    "tcs", "infosys", "wipro", "accenture", "cognizant", "capgemini", "ibm", "oracle", "cisco", "intel",
    "adobe", "salesforce", "sap", "deloitte", "kpmg", "ey", "pwc", "zoho", "freshworks", "flipkart", "ola", "paytm"
];

/**
 * Heuristic Analysis
 */
export const analyzeJobDescription = (jdText, company = "", role = "") => {
    const text = jdText.toLowerCase();
    const detectedSkills = {
        coreCS: [],
        languages: [],
        web: [],
        data: [],
        cloud: [],
        testing: [],
        other: []
    };
    const allDetectedCategories = [];

    // 1. Extract Skills
    Object.entries(SKILL_CATEGORIES).forEach(([category, keywords]) => {
        const found = keywords.filter(kw => text.includes(kw.toLowerCase()));
        if (found.length > 0) {
            detectedSkills[category] = found;
            allDetectedCategories.push(category);
        }
    });

    // 3. Default behavior if no skills detected
    if (allDetectedCategories.length === 0) {
        detectedSkills.other = FALLBACK_SKILLS;
        allDetectedCategories.push("other");
    }

    // 2. Company Intel Analysis
    const companyIntel = analyzeCompany(company, text);
    // Note: detectedSkills passed here must be used correctly in roundMapping
    const roundMapping = generateRoundMapping(companyIntel.type, detectedSkills);

    // 3. Calculate Readiness Score
    let score = 35; // Base

    // +5 per category (max 30)
    const categoryBonus = Math.min(allDetectedCategories.length * 5, 30);
    score += categoryBonus;

    // +10 if company provided
    if (company && company.trim().length > 1) score += 10;

    // +10 if role provided
    if (role && role.trim().length > 1) score += 10;

    // +10 if JD > 800 chars
    if (jdText.length > 800) score += 10;

    // Cap at 100
    score = Math.min(score, 100);

    // 4. Generate Artifacts
    const checklist = generateChecklist(detectedSkills);
    const plan7Days = generatePlan(detectedSkills);
    const questions = generateQuestions(detectedSkills);

    // Conform to Schema
    return {
        id: uuidv4(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        company: company || "",
        role: role || "",
        jdText,
        extractedSkills: detectedSkills,
        baseScore: score,
        finalScore: score, // Initially same as base
        skillConfidenceMap: {}, // To be populated by UI or init logic
        companyIntel, // Preserving as per previous logic, though not in strict user schema list, it's a sub-feature.

        // Transformed Artifacts
        roundMapping: roundMapping,
        checklist: checklist,
        plan7Days: plan7Days,
        questions: questions
    };
};

/**
 * Generators
 */

const analyzeCompany = (companyName, jdText) => {
    const name = (companyName || "").toLowerCase().trim();
    let type = "Startup";
    let size = "Unknown (<200)";
    let focus = "Practical Problem Solving + Stack Depth";

    // Heuristic: Enterprise Check
    const isKnownEnterprise = KNOWN_ENTERPRISES.some(k => name.includes(k));
    const hasEnterpriseKeywords = jdText.includes("mnc") || jdText.includes("global team") || jdText.includes("fortune 500");

    if (isKnownEnterprise || hasEnterpriseKeywords) {
        type = "Enterprise";
        size = "Enterprise (2000+)";
        focus = "Structured DSA + Core Fundamentals";
    } else {
        // Startup Logic (Default)
        type = "Startup";
        size = "Startup / Mid-Size (<2000)";
        focus = "Practical Problem Solving + Stack Depth";
    }

    // Industry Inference
    let industry = "Technology Services";
    if (jdText.includes("fintech") || jdText.includes("finance") || jdText.includes("bank")) industry = "FinTech";
    else if (jdText.includes("health") || jdText.includes("medical")) industry = "HealthTech";
    else if (jdText.includes("commerce") || jdText.includes("retail")) industry = "E-Commerce";
    else if (jdText.includes("saas")) industry = "SaaS Product";
    else if (jdText.includes("consulting")) industry = "Consulting";

    return { name: companyName, type, size, industry, focus };
};

const generateRoundMapping = (companyType, skills) => {
    const rounds = [];
    // skills keys are now camelCase
    const hasDSA = skills.coreCS && skills.coreCS.some(s => ["dsa", "algorithms", "data structures"].includes(s));

    if (companyType === "Enterprise") {
        rounds.push({
            roundTitle: "Round 1: Online Assessment",
            focusAreas: ["Aptitude (Quants, Logical)", "2-3 DSA Coding Problems"],
            whyItMatters: "Filters candidates based on raw problem-solving speed and logic."
        });
        rounds.push({
            roundTitle: "Round 2: Technical Interview I",
            focusAreas: ["DSA (Arrays, Trees, Strings)", "Core CS (DBMS/OS/CN)"],
            whyItMatters: "Validates your computer science fundamentals and coding cleanilness."
        });
        rounds.push({
            roundTitle: "Round 3: Technical Interview II",
            focusAreas: ["Advanced DSA (DP/Graphs)", "Low Level Design", "Projects"],
            whyItMatters: "Tests depth of knowledge and how you structure complex solutions."
        });
        rounds.push({
            roundTitle: "Round 4: Managerial / HR",
            focusAreas: ["Behavioral questions", "Values match", "Offer discussion"],
            whyItMatters: "Ensures culture fit and long-term alignment."
        });
    } else {
        // Startup Flow
        rounds.push({
            roundTitle: "Round 1: Screening / Task",
            focusAreas: ["Take-home assignment (build a feature)", "Live Coding (practical)"],
            whyItMatters: "Proves you can actually build things, not just invert binary trees."
        });
        rounds.push({
            roundTitle: "Round 2: Technical Deep Dive",
            focusAreas: ["Discussion on submission", "Tech Stack depth", "System Design basics"],
            whyItMatters: "Checks if you understand the 'Why' behind your code choices."
        });
        rounds.push({
            roundTitle: "Round 3: Culture Fit / Founder",
            focusAreas: ["Vision alignment", "Ownership mindset", "Salary negotiation"],
            whyItMatters: "Startups need people who take ownership and align with the mission."
        });
    }

    return rounds;
};

const generateChecklist = (skills) => {
    // skills keys camelCase
    const hasApps = (skills.web && skills.web.length > 0) || (skills.data && skills.data.length > 0);
    const hasCloud = skills.cloud && skills.cloud.length > 0;

    const checklist = [];

    checklist.push({
        roundTitle: "Round 1: Aptitude / Basics",
        items: [
            "Practice quantitative aptitude percentage questions",
            "Review logical reasoning patterns",
            "Brush up on verbal ability (reading comprehension)",
            "Revise basic programming syntax (C++/Java/Python)",
            "Solve 20 mock aptitude questions",
            "Review resume header and summary"
        ]
    });

    checklist.push({
        roundTitle: "Round 2: DSA + Core CS",
        items: [
            "Revise Arrays, Strings, and Linked Lists",
            "Practice Graphs and DP standard problems",
            "Review SQL normalization and ACID properties",
            "Brush up on Operating Systems (Process, Threads, Deadlock)",
            "Design Patterns (Singleton, Factory, Observer)",
            "Time Complexity analysis practice"
        ]
    });

    checklist.push({
        roundTitle: "Round 3: Tech Interview",
        items: [
            hasApps ? "Prepare deep dive for 'Tell me about your project'" : "Prepare to explain your final year project",
            "Review common interview problems for your primary language",
            hasCloud ? "Explain your CI/CD pipeline experience" : "Learn basics of deployment (Heroku/Netlify)",
            "Prepare answers for 'Why this tech stack?'",
            "System design basics (Load balancer, Caching, DB choice)",
            "Live coding practice (write clean, compilable code)"
        ]
    });

    checklist.push({
        roundTitle: "Round 4: Managerial / HR",
        items: [
            "Prepare STAR method answers for behavioral questions",
            "Research the company's recent news and values",
            "Prepare 'Where do you see yourself in 5 years?'",
            "Prepare 'Why should we hire you?'",
            "Prepare 2 questions to ask the interviewer"
        ]
    });

    return checklist;
};

const generatePlan = (skills) => {
    // keys camelCase
    const primaryLang = skills.languages?.[0] || "your primary language";
    const webTech = skills.web?.[0] || "web basics";

    return [
        { day: "Day 1-2: Foundations", focus: "Core CS & Languages", tasks: [`Review OOPs concepts in ${primaryLang}`, "Revise DBMS Indexing and SQL", "Solve 5 easy LeetCode problems", "Read about OS Memory Management"] },
        { day: "Day 3-4: Problem Solving", focus: "DSA & Algorithms", tasks: ["Focus on Trees and Graphs", "Implement standard algorithms (BFS, DFS, Binary Search)", "Solve 3 medium LeetCode problems", `Build a small POC using ${webTech}`] },
        { day: "Day 5: Synthesis", focus: "Projects & Design", tasks: ["Review your resume projects deeply", "Draw architecture diagrams for your projects", "Learn basic System Design (Scalability, CAP theorem)", "Prepare project defense answers"] },
        { day: "Day 6: Simulation", focus: "Mock Interviews", tasks: ["Do a peer mock interview", "Record yourself answering HR questions", "Review recent interview experiences of this company", "Test your code on paper/whiteboard"] },
        { day: "Day 7: Final Prep", focus: "Revision & Strategy", tasks: ["Revise weak areas identifed in mocks", "Relax and sleep well", "Organize documents and interview setup", "Quick review of cheat sheets"] }
    ];
};

const generateQuestions = (skills) => {
    const questions = [];

    if (skills.data && skills.data.length > 0) {
        questions.push({ q: "Explain the difference between SQL and NoSQL databases.", category: "Data" });
        questions.push({ q: "What is the N+1 problem in database queries?", category: "Data" });
    }

    if (skills.web && skills.web.length > 0) {
        questions.push({ q: "Explain the Virtual DOM and how it boosts performance.", category: "Web" });
        questions.push({ q: "What is the difference between Cookie, LocalStorage, and SessionStorage?", category: "Web" });
        questions.push({ q: "Explain CORS and how to handle it.", category: "Web" });
    }

    if (skills.languages && skills.languages.length > 0) {
        const lang = skills.languages[0];
        questions.push({ q: `How does memory management work in ${lang}?`, category: "Language" });
        questions.push({ q: `Explain polymorphism in ${lang}.`, category: "Language" });
    }

    if (skills.coreCS && skills.coreCS.length > 0) {
        questions.push({ q: "What is the difference between a Process and a Thread?", category: "OS" });
        questions.push({ q: "Explain the TCP 3-way handshake.", category: "Networks" });
    }

    if (skills.cloud && skills.cloud.length > 0) {
        questions.push({ q: "What is the difference between a container and a VM?", category: "DevOps" });
    }

    // Fill remaining with generics using a generator for uniqueness or just array
    const generics = [
        { q: "How do you handle a situation where you don't know the answer?", category: "Behavioral" },
        { q: "Explain a challenging bug you fixed recently.", category: "Project" },
        { q: "How would you design a URL shortener?", category: "System Design" },
        { q: "What is your approach to optimizing a slow API endpoint?", category: "Engineering" }
    ];

    for (let g of generics) {
        if (questions.length >= 10) break;
        questions.push(g);
    }

    return questions.slice(0, 10);
};
