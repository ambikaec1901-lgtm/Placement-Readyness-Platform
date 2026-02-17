
import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Lock, CheckCheck, Rocket, Zap, AlertTriangle } from "lucide-react";

export default function Ship() {
    const [complete, setComplete] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Check localStorage
        // Same logic as checklist page
        const checked = JSON.parse(localStorage.getItem("prp_test_checklist") || "{}");
        const passed = Object.values(checked).filter(Boolean).length;

        // We expect 10 passed items
        if (passed >= 10) {
            setComplete(true);
        } else {
            setComplete(false);
        }
        setLoading(false);
    }, []);

    if (loading) return null;

    if (!complete) {
        return (
            <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-8 text-center space-y-6 animate-in fade-in zoom-in duration-300">
                <div className="bg-white p-8 rounded-2xl shadow-xl border border-gray-100 max-w-md w-full relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-red-500 to-orange-500" />
                    <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-red-100">
                        <Lock className="h-8 w-8 text-red-500" />
                    </div>

                    <h1 className="text-2xl font-bold text-gray-900">Shipping Locked</h1>
                    <p className="text-gray-500 mt-2">
                        You must verify all 10 tests before accessing the shipping dashboard.
                    </p>

                    <div className="mt-6 flex flex-col gap-3">
                        <Link
                            to="/prp/07-test"
                            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-4 rounded-lg flex items-center justify-center gap-2 transition"
                        >
                            <CheckCheck className="h-5 w-5" />
                            View Test Checklist
                        </Link>
                        <Link
                            to="/"
                            className="w-full bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 font-medium py-3 px-4 rounded-lg transition"
                        >
                            Back to Home
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-indigo-900 to-purple-800 text-white p-8">
            <div className="max-w-4xl mx-auto text-center space-y-8 animate-in fade-in duration-700">

                <div className="inline-flex items-center justify-center px-4 py-1.5 rounded-full bg-green-500/20 text-green-300 border border-green-500/30 text-sm font-medium mb-4">
                    <CheckCheck className="h-4 w-4 mr-2" />
                    Quality Gates Passed
                </div>

                <h1 className="text-5xl font-extrabold tracking-tight">Ready for Deployment</h1>
                <p className="text-xl text-indigo-200 max-w-2xl mx-auto">
                    All core functionality has been verified. The application is stable and ready to ship to production.
                </p>

                <div className="grid md:grid-cols-3 gap-6 text-left mt-12">
                    <Card className="bg-white/10 border-white/10 backdrop-blur-sm text-indigo-100 hover:bg-white/20 transition cursor-pointer">
                        <CardHeader>
                            <Rocket className="h-8 w-8 text-blue-400 mb-2" />
                            <CardTitle className="text-white">Launch</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p>Deploy the validated build to Vercel/Netlify immediately.</p>
                        </CardContent>
                    </Card>

                    <Card className="bg-white/10 border-white/10 backdrop-blur-sm text-indigo-100 hover:bg-white/20 transition cursor-pointer">
                        <CardHeader>
                            <Zap className="h-8 w-8 text-yellow-400 mb-2" />
                            <CardTitle className="text-white">Performance</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p>Run final Lighthouse benchmarks for speed optimizations.</p>
                        </CardContent>
                    </Card>

                    <Card className="bg-white/10 border-white/10 backdrop-blur-sm text-indigo-100 hover:bg-white/20 transition cursor-pointer">
                        <CardHeader>
                            <AlertTriangle className="h-8 w-8 text-orange-400 mb-2" />
                            <CardTitle className="text-white">Diagnostics</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p>Check any final edge case logs before going live.</p>
                        </CardContent>
                    </Card>
                </div>

                <div className="mt-12 flex justify-center gap-4">
                    <button className="bg-white text-indigo-900 font-bold px-8 py-4 rounded-full shadow-lg hover:shadow-xl hover:scale-105 transition transform">
                        Ship V1.0 Release
                    </button>
                </div>

            </div>
        </div>
    );
}
