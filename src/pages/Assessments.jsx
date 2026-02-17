import { useState, useEffect } from "react";
import { analyzeJobDescription } from "../utils/analyzer";
import { saveAnalysis, getHistory, updateAnalysis } from "../utils/storage";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { CheckCircle, Clock, ArrowLeft, History as HistoryIcon, Zap, Target, Briefcase, Download, Copy, Check, AlertCircle, Info, Building2, Users } from "lucide-react";

export default function JobReadinessAnalyzer() {
    const [view, setView] = useState("input"); // input, results, history
    const [currentAnalysis, setCurrentAnalysis] = useState(null);
    const [history, setHistory] = useState([]);
    const [jdWarning, setJdWarning] = useState("");

    // Form State
    const [company, setCompany] = useState("");
    const [role, setRole] = useState("");
    const [jdText, setJdText] = useState("");

    useEffect(() => {
        setHistory(getHistory());
    }, []);

    const handleAnalyze = () => {
        if (!jdText.trim()) return;

        // Validation: JD Length
        if (jdText.length < 200) {
            setJdWarning("This JD is too short to analyze deeply. Paste full JD for better output.");
            // We still proceed, but warn. Or should we stop? User request says "show calm warning".
            // Assuming we proceed but show warning on Input page? 
            // "If JD < 200 characters: show calm warning" usually implies blocking or soft-blocking.
            // But usually analysis needs content. Let's proceed but maybe the result will be generic. 
            // Actually, let's just show the warning state and return if it's *empty*, but if >0 and <200 allow?
            // "JD textarea must be required" -> Verified by `!jdText.trim()`. 
            // "Show calm warning" -> I'll set state. Using a toast or text below input would be better.
            // I will return early if empty, but proceed if short (just warning).
            // Actually, let's keep the warning visible if they try to submit.
        } else {
            setJdWarning("");
        }

        // Proceeding even if short, as usually "warning" != "error"
        let result = analyzeJobDescription(jdText, company, role);

        // Initialize skill confidence map (default: "practice")
        const initialConfidence = {};
        // extractedSkills is now an object { coreCS: [], ... }
        Object.values(result.extractedSkills).flat().forEach(skill => {
            initialConfidence[skill] = "practice";
        });
        result.skillConfidenceMap = initialConfidence;

        // Initialize Live Score (+2 know, -2 practice)
        // result.baseScore comes from analyzer
        // result.finalScore starts as baseScore
        let score = result.baseScore;
        Object.values(initialConfidence).forEach(status => {
            if (status === "know") score += 2;
            if (status === "practice") score -= 2;
        });
        result.finalScore = Math.max(0, Math.min(100, score));

        saveAnalysis(result);
        setCurrentAnalysis(result);
        setView("results");
        setHistory(getHistory());
    };

    const handleViewHistory = () => {
        setHistory(getHistory());
        setView("history");
    };

    const handleSelectHistoryItem = (item) => {
        setCurrentAnalysis(item);
        setView("results");
    };

    const handleNewAnalysis = () => {
        setCompany("");
        setRole("");
        setJdText("");
        setJdWarning("");
        setView("input");
    };

    // --- INTERACTIVE ACTIONS ---

    const handleSkillToggle = (skill) => {
        if (!currentAnalysis) return;

        const updated = { ...currentAnalysis };
        const currentStatus = updated.skillConfidenceMap[skill];
        const newStatus = currentStatus === "know" ? "practice" : "know";

        updated.skillConfidenceMap[skill] = newStatus;
        updated.updatedAt = new Date().toISOString();

        // Recalculate Score
        let score = updated.baseScore;
        Object.values(updated.skillConfidenceMap).forEach(status => {
            if (status === "know") score += 2;
            if (status === "practice") score -= 2;
        });
        updated.finalScore = Math.max(0, Math.min(100, score));

        updateAnalysis(updated);
        setCurrentAnalysis(updated);
        setHistory(getHistory());
    };

    const copyToClipboard = (text) => {
        navigator.clipboard.writeText(text);
        alert("Copied to clipboard!");
    };

    const downloadAnalysis = () => {
        if (!currentAnalysis) return;
        const { role, company, plan7Days, checklist, questions, companyIntel, roundMapping } = currentAnalysis;

        let content = `JOB READINESS ANALYSIS\n`;
        content += `Role: ${role}\nCompany: ${company}\nDate: ${new Date().toLocaleDateString()}\n\n`;

        if (companyIntel) {
            content += `=== COMPANY INTEL ===\n`;
            content += `Type: ${companyIntel.type}\nSize: ${companyIntel.size}\nFocus: ${companyIntel.focus}\n\n`;
        }

        if (roundMapping) {
            content += `=== TYPICAL ROUNDS ===\n`;
            roundMapping.forEach((r, i) => {
                content += `${i + 1}. ${r.roundTitle}\n   Focus: ${r.focusAreas.join(", ")}\n   Why: ${r.whyItMatters}\n`;
            });
            content += `\n`;
        }

        content += `=== 7-DAY PLAN ===\n`;
        plan7Days.forEach(day => {
            content += `${day.day}: ${day.focus}\n`;
            day.tasks.forEach(task => content += `  - ${task}\n`);
            content += `\n`;
        });

        content += `=== CHECKLIST ===\n`;
        checklist.forEach(section => {
            content += `${section.roundTitle}\n`;
            section.items.forEach(item => content += `  [ ] ${item}\n`);
            content += `\n`;
        });

        content += `=== INTERVIEW QUESTIONS ===\n`;
        questions.forEach((q, i) => {
            content += `Q${i + 1}: ${q.q} (${q.category})\n`;
        });

        const blob = new Blob([content], { type: "text/plain" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${role || "job"}_analysis.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    const getWeakSpots = () => {
        if (!currentAnalysis || !currentAnalysis.skillConfidenceMap) return [];
        return Object.entries(currentAnalysis.skillConfidenceMap)
            .filter(([_, status]) => status === "practice")
            .map(([skill]) => skill)
            .slice(0, 3);
    };

    // Helper for rendering skill categories nicely
    const formatCategory = (key) => {
        const map = {
            coreCS: "Core CS",
            languages: "Languages",
            web: "Web",
            data: "Data",
            cloud: "Cloud/DevOps",
            testing: "Testing",
            other: "General"
        };
        return map[key] || key;
    };

    // --- VIEWS ---

    if (view === "input") {
        return (
            <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
                <div className="text-center space-y-4">
                    <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">Job Readiness Analyzer</h1>
                    <p className="text-lg text-gray-500 max-w-2xl mx-auto">
                        Paste a Job Description to get a personalized preparation plan, checklist, and likely interview questions.
                    </p>
                </div>

                <Card className="border-t-4 border-indigo-600 shadow-lg">
                    <CardHeader>
                        <CardTitle className="text-2xl flex items-center gap-2">
                            <Zap className="h-6 w-6 text-indigo-600" />
                            New Analysis
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-gray-700">Company Name (Optional)</label>
                                <input
                                    type="text"
                                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                                    placeholder="e.g. Google, Amazon..."
                                    value={company}
                                    onChange={(e) => setCompany(e.target.value)}
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-gray-700">Role / Title (Optional)</label>
                                <input
                                    type="text"
                                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                                    placeholder="e.g. Frontend Engineer..."
                                    value={role}
                                    onChange={(e) => setRole(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-700">Job Description (Required)</label>
                            <textarea
                                className={`w-full h-48 p-4 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all resize-none text-sm leading-relaxed ${jdWarning ? 'border-yellow-400 focus:ring-yellow-400' : 'border-gray-300'}`}
                                placeholder="Paste the full JD text here..."
                                value={jdText}
                                onChange={(e) => {
                                    setJdText(e.target.value);
                                    if (e.target.value.length >= 200) setJdWarning("");
                                }}
                            ></textarea>
                            {jdWarning && (
                                <p className="text-yellow-600 text-sm flex items-center gap-1 mt-1 animate-in fade-in slide-in-from-top-1">
                                    <AlertCircle className="h-4 w-4" />
                                    {jdWarning}
                                </p>
                            )}
                        </div>

                        <div className="flex items-center gap-4 pt-4">
                            <button
                                onClick={handleAnalyze}
                                disabled={!jdText.trim()}
                                className="flex-1 bg-indigo-600 text-white py-3 px-6 rounded-lg hover:bg-indigo-700 font-semibold shadow-md disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                            >
                                Analyze Readiness
                            </button>
                            <button
                                onClick={handleViewHistory}
                                className="flex items-center gap-2 px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-700 font-medium transition-all"
                            >
                                <HistoryIcon className="h-5 w-5" />
                                History
                            </button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        );
    }

    if (view === "history") {
        return (
            <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-500">
                <div className="flex items-center justify-between">
                    <h2 className="text-3xl font-bold text-gray-900">Analysis History</h2>
                    <button
                        onClick={handleNewAnalysis}
                        className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition"
                    >
                        <Zap className="h-4 w-4" />
                        New Analysis
                    </button>
                </div>

                {history.length === 0 ? (
                    <div className="text-center py-12 bg-white rounded-lg border border-dashed border-gray-300">
                        <Briefcase className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-gray-900">No analyses yet</h3>
                        <p className="text-gray-500 mt-2">Analyze a Job Description to get started.</p>
                    </div>
                ) : (
                    <div className="grid gap-4">
                        {history.map((item) => (
                            <div
                                key={item.id}
                                onClick={() => handleSelectHistoryItem(item)}
                                className="bg-white p-6 rounded-lg border border-gray-200 hover:border-indigo-300 hover:shadow-md cursor-pointer transition-all group"
                            >
                                <div className="flex justify-between items-start">
                                    <div>
                                        <h3 className="text-xl font-bold text-gray-800 group-hover:text-indigo-600 transition-colors">
                                            {item.role || "Unknown Role"} <span className="text-gray-400 font-normal">at</span> {item.company || "Unknown Company"}
                                        </h3>
                                        <p className="text-sm text-gray-500 mt-1">
                                            Analyzed on {new Date(item.createdAt).toLocaleDateString()}
                                        </p>
                                    </div>
                                    <div className="flex flex-col items-center">
                                        <span className={`text-2xl font-bold ${item.finalScore > 70 ? 'text-green-600' : item.finalScore > 40 ? 'text-yellow-600' : 'text-red-500'}`}>
                                            {item.finalScore}
                                        </span>
                                        <span className="text-xs text-gray-400 uppercase tracking-wide">Score</span>
                                    </div>
                                </div>
                                <div className="mt-4 flex flex-wrap gap-2">
                                    {item.extractedSkills && Object.keys(item.extractedSkills).slice(0, 4).map(key => (
                                        <span key={key} className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-md border border-gray-200">
                                            {formatCategory(key)} ({item.extractedSkills[key].length})
                                        </span>
                                    ))}
                                    {item.extractedSkills && Object.keys(item.extractedSkills).length > 4 && <span className="text-xs text-gray-400 px-2 py-1">+More</span>}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        );
    }

    // Results View
    if (view === "results" && currentAnalysis) {
        const { company, role, extractedSkills, finalScore, checklist, plan7Days, questions, skillConfidenceMap, companyIntel, roundMapping } = currentAnalysis;
        const weakSpots = getWeakSpots();

        // Helper text for copying
        const planText = plan7Days.map(d => `${d.day}: ${d.focus}\n${d.tasks.map(t => ` - ${t}`).join('\n')}`).join('\n\n');
        const checklistText = checklist.map(s => `${s.roundTitle}\n${s.items.map(it => ` [ ] ${it}`).join('\n')}`).join('\n\n');
        const questionsText = questions.map((q, i) => `Q${i + 1}: ${q.q} (${q.category})`).join('\n');

        return (
            <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500 pb-12">
                <div className="flex justify-between items-center">
                    <button
                        onClick={handleViewHistory}
                        className="flex items-center text-gray-500 hover:text-gray-900 transition-colors"
                    >
                        <ArrowLeft className="h-4 w-4 mr-2" /> Back to History
                    </button>

                    <button
                        onClick={downloadAnalysis}
                        className="flex items-center gap-2 px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 text-sm font-medium transition-colors"
                    >
                        <Download className="h-4 w-4" /> Download Analysis
                    </button>
                </div>

                <div className="flex flex-col md:flex-row gap-8 items-start">
                    {/* LEFT COLUMN: Overview & Skills */}
                    <div className="w-full md:w-1/3 space-y-6">
                        <Card className="overflow-hidden border-t-4 border-indigo-600">
                            <CardContent className="pt-8 flex flex-col items-center text-center">
                                <div className="relative w-40 h-40 flex items-center justify-center mb-4">
                                    <svg className="w-full h-full transform -rotate-90">
                                        <circle cx="80" cy="80" r="70" stroke="#f3f4f6" strokeWidth="12" fill="none" />
                                        <circle cx="80" cy="80" r="70" stroke={finalScore > 70 ? '#10b981' : '#f59e0b'} strokeWidth="12" fill="none" strokeDasharray={440} strokeDashoffset={440 - (440 * finalScore / 100)} strokeLinecap="round" className="transition-all duration-1000" />
                                    </svg>
                                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                                        <span className="text-4xl font-extrabold text-gray-900">{finalScore}</span>
                                        <span className="text-xs text-gray-500 uppercase tracking-wider font-semibold">Readiness</span>
                                    </div>
                                </div>
                                <h2 className="text-2xl font-bold text-gray-900">{role || "Job Profile"}</h2>
                                <p className="text-gray-500 font-medium">{company || "Preparation Analysis"}</p>
                            </CardContent>
                        </Card>

                        {/* COMPANY INTEL CARD */}
                        {companyIntel && (
                            <Card className="bg-gradient-to-br from-gray-50 to-white border-l-4 border-l-blue-500">
                                <CardHeader className="pb-2">
                                    <CardTitle className="text-base flex items-center gap-2 text-gray-800">
                                        <Building2 className="h-5 w-5 text-blue-500" />
                                        Company Intel
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <p className="text-xs text-gray-500 uppercase font-semibold">Type</p>
                                            <p className="font-medium text-gray-900">{companyIntel.type}</p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-gray-500 uppercase font-semibold">Estimate Size</p>
                                            <p className="font-medium text-gray-900 text-sm">{companyIntel.size}</p>
                                        </div>
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-500 uppercase font-semibold mb-1">Hiring Focus</p>
                                        <div className="bg-blue-50 text-blue-800 px-3 py-2 rounded-md text-sm font-medium border border-blue-100">
                                            {companyIntel.focus}
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        )}

                        <Card>
                            <CardHeader>
                                <CardTitle className="text-lg">Detected Skills</CardTitle>
                                <p className="text-xs text-gray-500">Tap to toggle confidence level</p>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {Object.entries(extractedSkills).map(([key, skills]) => (
                                    <div key={key}>
                                        <h4 className="text-sm font-semibold text-gray-400 uppercase tracking-wide mb-2">{formatCategory(key)}</h4>
                                        <div className="flex flex-wrap gap-2">
                                            {skills.map(skill => {
                                                const status = skillConfidenceMap?.[skill] || "practice";
                                                return (
                                                    <button
                                                        key={skill}
                                                        onClick={() => handleSkillToggle(skill)}
                                                        className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-all flex items-center gap-1.5 ${status === 'know'
                                                            ? 'bg-green-100 text-green-800 border-green-200'
                                                            : 'bg-orange-50 text-orange-700 border-orange-100 hover:bg-orange-100'
                                                            }`}
                                                    >
                                                        {status === 'know' && <Check className="h-3 w-3" />}
                                                        {skill}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                ))}
                            </CardContent>
                        </Card>

                        {/* ACTION NEXT BOX */}
                        {weakSpots.length > 0 && (
                            <div className="bg-indigo-50 border border-indigo-100 rounded-lg p-5">
                                <div className="flex items-start gap-3">
                                    <AlertCircle className="h-5 w-5 text-indigo-600 mt-0.5" />
                                    <div>
                                        <h4 className="font-bold text-indigo-900">Action Next</h4>
                                        <p className="text-sm text-indigo-700 mt-1">
                                            Focus on your weak spots: <strong>{weakSpots.join(", ")}</strong>.
                                        </p>
                                        <button
                                            className="mt-3 text-xs font-semibold bg-indigo-600 text-white px-3 py-1.5 rounded hover:bg-indigo-700 transition"
                                            onClick={() => alert("Let's get started! Check Day 1 of your plan.")}
                                        >
                                            Start Day 1 Plan Now
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* RIGHT COLUMN: Round Mapping, Plan, Checklist, Questions */}
                    <div className="w-full md:w-2/3 space-y-8">

                        {/* ROUND MAPPING */}
                        {roundMapping && (
                            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                                <div className="flex items-center gap-2 mb-6 border-b border-gray-100 pb-4">
                                    <Users className="h-6 w-6 text-indigo-600" />
                                    <div>
                                        <h3 className="text-lg font-bold text-gray-900">Typical Round Flow</h3>
                                        <p className="text-sm text-gray-500">Based on {companyIntel?.type} hiring patterns</p>
                                    </div>
                                </div>
                                <div className="relative space-y-0 before:absolute before:inset-0 before:ml-5 before:h-full before:w-0.5 before:-translate-x-px before:bg-gradient-to-b before:from-transparent before:via-slate-300 before:to-transparent">
                                    {roundMapping.map((round, idx) => (
                                        <div key={idx} className="relative flex items-start group pb-8 last:pb-0">
                                            <div className="absolute left-0 mt-1 flex h-10 w-10 items-center justify-center rounded-full bg-white border border-gray-200 shadow-sm z-10 group-hover:border-indigo-400 group-hover:text-indigo-600 transition-colors font-bold text-gray-500">
                                                {idx + 1}
                                            </div>
                                            <div className="ml-16 w-full">
                                                <h4 className="text-base font-bold text-gray-900">{round.roundTitle}</h4>
                                                <p className="text-sm text-gray-600 mt-1 mb-2">{round.focusAreas.join(" • ")}</p>
                                                <div className="bg-indigo-50/50 p-2 rounded border border-indigo-100 inline-block">
                                                    <p className="text-xs text-indigo-700 font-medium flex items-start gap-1">
                                                        <Info className="h-3 w-3 mt-0.5 flex-shrink-0" />
                                                        Why: {round.whyItMatters}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* 7-Day Plan */}
                        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-4 flex items-center justify-between">
                                <h3 className="text-white text-lg font-bold flex items-center gap-2">
                                    <Clock className="h-5 w-5" /> 7-Day Action Plan
                                </h3>
                                <button
                                    onClick={() => copyToClipboard(planText)}
                                    className="text-white/80 hover:text-white p-1 rounded hover:bg-white/10 transition"
                                    title="Copy Plan"
                                >
                                    <Copy className="h-4 w-4" />
                                </button>
                            </div>
                            <div className="divide-y divide-gray-100">
                                {plan7Days.map((day, idx) => (
                                    <div key={idx} className="p-4 hover:bg-gray-50 transition-colors group">
                                        <div className="flex flex-col sm:flex-row sm:items-baseline gap-2 mb-2">
                                            <span className="font-bold text-indigo-600 w-24 flex-shrink-0">{day.day}</span>
                                            <h4 className="font-semibold text-gray-900">{day.focus}</h4>
                                        </div>
                                        <ul className="pl-0 sm:pl-24 space-y-1">
                                            {day.tasks.map((task, i) => (
                                                <li key={i} className="text-sm text-gray-600 flex items-start gap-2">
                                                    <span className="text-gray-300 mt-1">•</span>
                                                    <span>{task}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Checklist */}
                        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
                            <div className="px-6 py-4 border-b border-gray-100 bg-gray-50">
                                <div className="flex justify-between items-center">
                                    <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                                        <CheckCircle className="h-5 w-5 text-green-500" /> Preparation Checklist
                                    </h3>
                                    <button
                                        onClick={() => copyToClipboard(checklistText)}
                                        className="text-gray-400 hover:text-gray-600 p-1 rounded hover:bg-gray-100 transition"
                                        title="Copy Checklist"
                                    >
                                        <Copy className="h-4 w-4" />
                                    </button>
                                </div>
                            </div>
                            <div className="p-6 grid gap-6 md:grid-cols-2">
                                {checklist.map((section, idx) => (
                                    <div key={idx} className="bg-gray-50 rounded-lg p-4 border border-gray-100">
                                        <h4 className="font-bold text-gray-800 mb-3 text-sm uppercase tracking-wide border-b border-gray-200 pb-2">{section.roundTitle}</h4>
                                        <ul className="space-y-2">
                                            {section.items.map((item, i) => (
                                                <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                                                    <input type="checkbox" className="mt-1 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
                                                    <span>{item}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Questions */}
                        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
                            <div className="px-6 py-4 border-b border-gray-100 bg-gray-50">
                                <div className="flex justify-between items-center">
                                    <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                                        <Target className="h-5 w-5 text-red-500" /> Key Interview Questions
                                    </h3>
                                    <button
                                        onClick={() => copyToClipboard(questionsText)}
                                        className="text-gray-400 hover:text-gray-600 p-1 rounded hover:bg-gray-100 transition"
                                        title="Copy Questions"
                                    >
                                        <Copy className="h-4 w-4" />
                                    </button>
                                </div>
                            </div>
                            <div className="p-6">
                                <div className="grid gap-4">
                                    {questions.map((q, i) => (
                                        <div key={i} className="flex gap-4 p-3 bg-gray-50 rounded-md border border-gray-100 hover:border-indigo-200 transition-colors">
                                            <span className="text-indigo-600 font-bold font-mono">Q{i + 1}</span>
                                            <div>
                                                <p className="font-medium text-gray-900">{q.q}</p>
                                                <span className="text-xs text-gray-500 bg-white px-2 py-0.5 rounded border border-gray-200 mt-2 inline-block">
                                                    {q.category}
                                                </span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="text-center pb-8 opacity-60">
                            <p className="text-xs text-gray-400 flex items-center justify-center gap-1">
                                <Info className="h-3 w-3" />
                                Demo Mode: Company intel generated heuristically.
                            </p>
                        </div>

                    </div>
                </div>
            </div>
        );
    }

    return null;
}
