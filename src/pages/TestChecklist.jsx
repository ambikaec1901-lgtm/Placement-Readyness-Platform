
import { useState, useEffect } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { CheckCircle, AlertTriangle, Lock, Unlock, ClipboardCheck, ArrowRight, RotateCcw } from "lucide-react";
import { Link } from "react-router-dom";

const CHECKLIST_ITEMS = [
    { id: 1, text: "JD required validation works", hint: "Try submitting empty JD on Analyzer page." },
    { id: 2, text: "Short JD warning shows for <200 chars", hint: "Paste a short text and clear focus. Verify warning." },
    { id: 3, text: "Skills extraction groups correctly", hint: "Paste known JD. Check 'Detected Skills' grouping." },
    { id: 4, text: "Round mapping changes based on company + skills", hint: "Test 'Google' vs 'Startup'. See if rounds differ." },
    { id: 5, text: "Score calculation is deterministic", hint: "Score should be same for same input every time." },
    { id: 6, text: "Skill toggles update score live", hint: "Click skills. Score updates immediately." },
    { id: 7, text: "Changes persist after refresh", hint: "Toggle skills, refresh page. verifies local storage." },
    { id: 8, text: "History saves and loads correctly", hint: "Check History tab. Click old item." },
    { id: 9, text: "Export buttons copy the correct content", hint: "Click Copy/Download. Verify clipboard." },
    { id: 10, text: "No console errors on core pages", hint: "Open DevTools. Navigate around." }
];

export default function TestChecklist() {
    const [checkedItems, setCheckedItems] = useState({});
    const [isClient, setIsClient] = useState(false);

    useEffect(() => {
        setIsClient(true);
        const saved = localStorage.getItem("prp_test_checklist");
        if (saved) {
            setCheckedItems(JSON.parse(saved));
        }
    }, []);

    const handleToggle = (id) => {
        const nextState = { ...checkedItems, [id]: !checkedItems[id] };
        setCheckedItems(nextState);
        localStorage.setItem("prp_test_checklist", JSON.stringify(nextState));
    };

    const handleReset = () => {
        if (confirm("Reset all test progress?")) {
            setCheckedItems({});
            localStorage.setItem("prp_test_checklist", JSON.stringify({}));
        }
    };

    const completedCount = Object.values(checkedItems).filter(Boolean).length;
    const isComplete = completedCount === CHECKLIST_ITEMS.length;

    if (!isClient) return null;

    return (
        <div className="min-h-screen bg-gray-50 p-8">
            <div className="max-w-3xl mx-auto space-y-8">

                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                            <ClipboardCheck className="h-8 w-8 text-indigo-600" />
                            Test Checklist
                        </h1>
                        <p className="text-gray-500 mt-1">Verify implementation before shipping.</p>
                    </div>
                    <div className="bg-white px-4 py-2 rounded-lg shadow-sm border border-gray-200 flex items-center gap-3">
                        <div className="text-right">
                            <p className="text-xs text-gray-400 uppercase font-bold">Status</p>
                            <p className={`font-mono font-bold ${isComplete ? 'text-green-600' : 'text-orange-600'}`}>
                                {completedCount} / {CHECKLIST_ITEMS.length} Passed
                            </p>
                        </div>
                        {isComplete ? (
                            <CheckCircle className="h-8 w-8 text-green-500" />
                        ) : (
                            <AlertTriangle className="h-8 w-8 text-orange-500" />
                        )}
                    </div>
                </div>

                {/* Warning Banner */}
                {!isComplete && (
                    <div className="bg-orange-50 border-l-4 border-orange-500 p-4 rounded-r-lg flex items-start gap-3">
                        <AlertTriangle className="h-5 w-5 text-orange-600 mt-0.5" />
                        <div>
                            <h3 className="text-orange-900 font-bold">Shipping Locked</h3>
                            <p className="text-orange-700 text-sm">
                                You must pass all 10 tests before accessing the Shipping Dashboard.
                            </p>
                        </div>
                    </div>
                )}

                {/* List */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg">Core Features Verification</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-1">
                        {CHECKLIST_ITEMS.map((item) => (
                            <div
                                key={item.id}
                                className={`group flex items-start gap-4 p-4 rounded-lg border transition-all ${checkedItems[item.id] ? 'bg-green-50 border-green-200' : 'bg-white border-gray-100 hover:border-indigo-200'}`}
                            >
                                <div className="pt-0.5">
                                    <input
                                        type="checkbox"
                                        className="h-5 w-5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                                        checked={!!checkedItems[item.id]}
                                        onChange={() => handleToggle(item.id)}
                                    />
                                </div>
                                <div className="flex-1 cursor-pointer" onClick={() => handleToggle(item.id)}>
                                    <p className={`font-medium ${checkedItems[item.id] ? 'text-green-900' : 'text-gray-900'}`}>
                                        {item.text}
                                    </p>
                                    <p className="text-sm text-gray-500 mt-1 flex items-center gap-1">
                                        <span className="bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded text-xs font-medium">Hint</span>
                                        {item.hint}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </CardContent>
                </Card>

                {/* Actions */}
                <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                    <button
                        onClick={handleReset}
                        className="text-gray-500 hover:text-red-600 flex items-center gap-2 text-sm font-medium transition"
                    >
                        <RotateCcw className="h-4 w-4" /> Reset Checklist
                    </button>

                    <Link
                        to="/prp/08-ship"
                        className={`flex items-center gap-2 px-6 py-3 rounded-lg font-bold text-white transition-all shadow-md ${isComplete
                                ? 'bg-green-600 hover:bg-green-700 cursor-pointer'
                                : 'bg-gray-300 cursor-not-allowed'
                            }`}
                        onClick={(e) => !isComplete && e.preventDefault()}
                    >
                        {isComplete ? <Unlock className="h-5 w-5" /> : <Lock className="h-5 w-5" />}
                        Proceed to Ship
                        <ArrowRight className="h-5 w-5" />
                    </Link>
                </div>

            </div>
        </div>
    );
}
