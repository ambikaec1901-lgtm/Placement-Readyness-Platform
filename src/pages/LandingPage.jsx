import { useNavigate } from "react-router-dom";
import { Code, Video, BarChart2, CheckCircle } from "lucide-react";

export default function LandingPage() {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
            {/* Navbar Placeholder - Optional for landing page */}
            <nav className="bg-white shadow-sm">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16">
                        <div className="flex items-center">
                            <span className="text-xl font-bold text-indigo-600">Placement Prep</span>
                        </div>
                        <div className="flex items-center space-x-4">
                            <button
                                onClick={() => navigate("/dashboard")}
                                className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium"
                            >
                                Log in
                            </button>
                            <button
                                onClick={() => navigate("/dashboard")}
                                className="bg-indigo-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-indigo-700"
                            >
                                Sign up
                            </button>
                        </div>
                    </div>
                </div>
            </nav>

            <main className="flex-grow">
                {/* Hero Section */}
                <div className="bg-white">
                    <div className="max-w-7xl mx-auto py-16 px-4 sm:py-24 sm:px-6 lg:px-8">
                        <div className="text-center">
                            <h1 className="text-4xl font-extrabold text-gray-900 sm:text-5xl sm:tracking-tight lg:text-6xl">
                                Ace Your Placement
                            </h1>
                            <p className="mt-4 max-w-2xl mx-auto text-xl text-gray-500">
                                Practice, assess, and prepare for your dream job with our comprehensive platform designed for students.
                            </p>
                            <div className="mt-8 flex justify-center">
                                <button
                                    onClick={() => navigate("/dashboard")}
                                    className="inline-flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 md:py-4 md:text-lg md:px-10 shadow-sm transition-colors"
                                >
                                    Get Started
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Features Section */}
                <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:py-16 lg:px-8">
                    <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
                        {/* Feature 1 */}
                        <div className="bg-white overflow-hidden shadow rounded-lg hover:shadow-md transition-shadow duration-300">
                            <div className="p-6">
                                <div className="flex items-center">
                                    <div className="flex-shrink-0 bg-indigo-500 rounded-md p-3">
                                        <Code className="h-6 w-6 text-white" />
                                    </div>
                                    <h3 className="ml-4 text-lg font-medium text-gray-900">Practice Problems</h3>
                                </div>
                                <p className="mt-4 text-base text-gray-500">
                                    Solve hundreds of coding challenges tailored for top tech companies.
                                </p>
                            </div>
                        </div>

                        {/* Feature 2 */}
                        <div className="bg-white overflow-hidden shadow rounded-lg hover:shadow-md transition-shadow duration-300">
                            <div className="p-6">
                                <div className="flex items-center">
                                    <div className="flex-shrink-0 bg-indigo-500 rounded-md p-3">
                                        <Video className="h-6 w-6 text-white" />
                                    </div>
                                    <h3 className="ml-4 text-lg font-medium text-gray-900">Mock Interviews</h3>
                                </div>
                                <p className="mt-4 text-base text-gray-500">
                                    Simulate real interviews with AI-driven feedback and peer mock sessions.
                                </p>
                            </div>
                        </div>

                        {/* Feature 3 */}
                        <div className="bg-white overflow-hidden shadow rounded-lg hover:shadow-md transition-shadow duration-300">
                            <div className="p-6">
                                <div className="flex items-center">
                                    <div className="flex-shrink-0 bg-indigo-500 rounded-md p-3">
                                        <BarChart2 className="h-6 w-6 text-white" />
                                    </div>
                                    <h3 className="ml-4 text-lg font-medium text-gray-900">Track Progress</h3>
                                </div>
                                <p className="mt-4 text-base text-gray-500">
                                    Visualize your growth with detailed analytics and performance metrics.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            {/* Footer */}
            <footer className="bg-gray-800">
                <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
                    <p className="text-center text-base text-gray-400">
                        &copy; 2026 Placement Readiness Platform. All rights reserved.
                    </p>
                </div>
            </footer>
        </div>
    );
}
