
import { useState, useEffect } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { CheckCircle, Circle, Link as LinkIcon, Copy, ExternalLink, ShieldCheck, Trophy, AlertTriangle } from "lucide-react";
import { Link } from "react-router-dom";

const STEPS = [
    { id: 1, label: "Project Initialization" },
    { id: 2, label: "Landing & Dashboard UI" },
    { id: 3, label: "Job Analysis Engine" },
    { id: 4, label: "History & Persistence" },
    { id: 5, label: "Company Intel & Rounds" },
    { id: 6, label: "7-Day Plan & Checklist" },
    { id: 7, label: "Testing & Validation" },
    { id: 8, label: "Final Polish & Shipping" }
];

export default function Proof() {
    const [links, setLinks] = useState({
        lovable: "",
        github: "",
        deployed: ""
    });

    // Track completion of the 8 steps manually for now, or assume mostly done?
    // User asked to "Show all 8 steps with status: Completed / Pending". 
    // I will make them toggleable or auto-calculated. 
    // Given step 7 is "Test Checklist", we can auto-check it if checklist is passed.
    // Step 8 is this page. 
    // Others are assumed done if we are here? 
    // To make it robust, I'll store step status in localStorage too.
    const [completedSteps, setCompletedSteps] = useState({});
    const [checklistPassed, setChecklistPassed] = useState(false);
    const [isShipped, setIsShipped] = useState(false);

    useEffect(() => {
        // Load links
        const savedLinks = localStorage.getItem("prp_final_submission");
        if (savedLinks) {
            setLinks(JSON.parse(savedLinks));
        }

        // Load step status
        const savedSteps = localStorage.getItem("prp_proof_steps");
        if (savedSteps) {
            setCompletedSteps(JSON.parse(savedSteps));
        } else {
            // Initialize with typical state or empty
            // Let's default 1-6 to true for convenience, but allow toggle
            const initial = {};
            STEPS.forEach(s => initial[s.id] = true);
            setCompletedSteps(initial);
            localStorage.setItem("prp_proof_steps", JSON.stringify(initial));
        }

        // Check checklist status (Step 7)
        const checklistData = JSON.parse(localStorage.getItem("prp_test_checklist") || "{}");
        const passedCount = Object.values(checklistData).filter(Boolean).length;
        const isPassed = passedCount >= 10;
        setChecklistPassed(isPassed);

        // Auto-update Step 7 based on actual checklist
        if (isPassed) {
            updateStep(7, true);
        } else {
            updateStep(7, false);
        }

    }, []);

    const updateStep = (id, status) => {
        setCompletedSteps(prev => {
            const next = { ...prev, [id]: status };
            localStorage.setItem("prp_proof_steps", JSON.stringify(next));
            return next;
        });
    };

    const updateLink = (key, value) => {
        const next = { ...links, [key]: value };
        setLinks(next);
        localStorage.setItem("prp_final_submission", JSON.stringify(next));
    };

    // derived status
    const allStepsDone = STEPS.every(s => completedSteps[s.id]);
    const allLinksPresent = links.lovable && links.github && links.deployed; // Simple check, could add regex
    const validLinks = [links.lovable, links.github, links.deployed].every(l => l && (l.startsWith("http://") || l.startsWith("https://")));

    useEffect(() => {
        const canShip = allStepsDone && checklistPassed && validLinks;
        setIsShipped(canShip);
    }, [completedSteps, checklistPassed, links]);

    const copyToClipboard = () => {
        const text = `
------------------------------------------
Placement Readiness Platform — Final Submission

Lovable Project: ${links.lovable}
GitHub Repository: ${links.github}
Live Deployment: ${links.deployed}

Core Capabilities:
- JD skill extraction (deterministic)
- Round mapping engine
- 7-day prep plan
- Interactive readiness scoring
- History persistence
------------------------------------------
`.trim();
        navigator.clipboard.writeText(text);
        alert("Submission copied to clipboard!");
    };

    return (
        <div className="min-h-screen bg-gray-50 p-8 font-sans text-gray-900">
            <div className="max-w-4xl mx-auto space-y-8">

                {/* Header with Status Badge */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 flex items-center gap-3">
                            <ShieldCheck className="h-8 w-8 text-indigo-600" />
                            Proof of Work
                        </h1>
                        <p className="text-gray-500 mt-1">Final verification and export for your portfolio.</p>
                    </div>

                    <div className={`px-6 py-2 rounded-full border-2 font-bold text-sm tracking-wide uppercase flex items-center gap-2 ${isShipped ? 'bg-green-100 border-green-500 text-green-700' : 'bg-gray-100 border-gray-300 text-gray-500'}`}>
                        {isShipped ? (
                            <>
                                <Trophy className="h-5 w-5" />
                                Shipped
                            </>
                        ) : (
                            <>
                                <Circle className="h-4 w-4" />
                                In Progress
                            </>
                        )}
                    </div>
                </div>

                {/* Completion Message */}
                {isShipped && (
                    <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl p-8 text-white shadow-xl animate-in fade-in zoom-in duration-500">
                        <h2 className="text-2xl font-bold mb-2">You built a real product.</h2>
                        <p className="text-indigo-100 text-lg leading-relaxed">
                            Not a tutorial. Not a clone.<br />
                            A structured tool that solves a real problem.<br /><br />
                            This is your proof of work.
                        </p>
                        <div className="mt-6">
                            <button
                                onClick={copyToClipboard}
                                className="bg-white text-indigo-700 hover:bg-indigo-50 font-bold py-3 px-6 rounded-lg flex items-center gap-2 transition shadow-md"
                            >
                                <Copy className="h-5 w-5" />
                                Copy Final Submission
                            </button>
                        </div>
                    </div>
                )}

                <div className="grid md:grid-cols-2 gap-8">

                    {/* Step Completion Overview */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg">Step Completion</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {STEPS.map((step) => {
                                const isDone = completedSteps[step.id];
                                // Lock step 7 to checklist logic
                                const isLocked = step.id === 7;

                                return (
                                    <div key={step.id} className="flex items-center justify-between p-3 rounded-lg border border-gray-100 hover:border-gray-200 transition-colors">
                                        <div className="flex items-center gap-3">
                                            <button
                                                onClick={() => !isLocked && updateStep(step.id, !isDone)}
                                                disabled={isLocked}
                                                className={`rounded-full p-1 transition-colors ${isDone ? 'text-green-500' : 'text-gray-300 hover:text-gray-400'}`}
                                            >
                                                {isDone ? <CheckCircle className="h-6 w-6" /> : <Circle className="h-6 w-6" />}
                                            </button>
                                            <span className={`font-medium ${isDone ? 'text-gray-900' : 'text-gray-500'}`}>
                                                {step.label}
                                            </span>
                                        </div>
                                        {isLocked && (
                                            <Link to="/prp/07-test" className="text-xs text-indigo-600 hover:underline">
                                                Check Status
                                            </Link>
                                        )}
                                    </div>
                                );
                            })}
                        </CardContent>
                    </Card>

                    {/* Artifact Inputs */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg">Project Artifacts</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                                    <LinkIcon className="h-4 w-4" /> Lovable Project Link
                                </label>
                                <input
                                    type="url"
                                    className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                                    placeholder="https://lovable.dev/..."
                                    value={links.lovable}
                                    onChange={(e) => updateLink('lovable', e.target.value)}
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                                    <ExternalLink className="h-4 w-4" /> GitHub Repository
                                </label>
                                <input
                                    type="url"
                                    className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                                    placeholder="https://github.com/..."
                                    value={links.github}
                                    onChange={(e) => updateLink('github', e.target.value)}
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                                    <ExternalLink className="h-4 w-4" /> Deployed URL
                                </label>
                                <input
                                    type="url"
                                    className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                                    placeholder="https://my-app.vercel.app"
                                    value={links.deployed}
                                    onChange={(e) => updateLink('deployed', e.target.value)}
                                />
                            </div>

                            {!validLinks && (
                                <div className="bg-yellow-50 border-l-4 border-yellow-400 p-3 rounded-r text-sm text-yellow-800 flex items-start gap-2">
                                    <AlertTriangle className="h-4 w-4 mt-0.5" />
                                    <p>Please enter valid URLs (starting with http:// or https://) to enable shipping.</p>
                                </div>
                            )}

                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
