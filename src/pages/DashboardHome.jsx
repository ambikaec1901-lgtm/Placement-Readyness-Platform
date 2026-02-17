import {
    Radar,
    RadarChart,
    PolarGrid,
    PolarAngleAxis,
    PolarRadiusAxis,
    ResponsiveContainer
} from 'recharts';
import { Play } from 'lucide-react';
import {
    Card,
    CardHeader,
    CardTitle,
    CardContent
} from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';

export default function DashboardHome() {
    // Data for the radar chart
    const skillData = [
        { subject: 'DSA', A: 75, fullMark: 100 },
        { subject: 'Sys Design', A: 60, fullMark: 100 },
        { subject: 'Communication', A: 80, fullMark: 100 },
        { subject: 'Resume', A: 85, fullMark: 100 },
        { subject: 'Aptitude', A: 70, fullMark: 100 },
    ];

    // Circular progress configuration
    const readinessScore = 72;
    const radius = 80;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (readinessScore / 100) * circumference;

    // Weekly goals data
    const weekDays = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
    const activeDays = [true, true, false, true, true, false, false]; // Mon, Tue, Thu, Fri active as example

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-8">

            {/* 1. Overall Readiness */}
            <Card className="flex flex-col items-center justify-center py-8">
                <CardHeader className="pb-2">
                    <CardTitle className="text-xl text-gray-700">Overall Readiness</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col items-center relative">
                    <div className="relative w-48 h-48 flex items-center justify-center">
                        {/* Background Circle */}
                        <svg width="200" height="200" className="transform -rotate-90">
                            <circle
                                cx="100"
                                cy="100"
                                r={radius}
                                stroke="#e5e7eb"
                                strokeWidth="12"
                                fill="transparent"
                            />
                            {/* Progress Circle */}
                            <circle
                                cx="100"
                                cy="100"
                                r={radius}
                                stroke="#4f46e5" // indigo-600
                                strokeWidth="12"
                                fill="transparent"
                                strokeDasharray={circumference}
                                strokeDashoffset={strokeDashoffset}
                                strokeLinecap="round"
                                className="transition-all duration-1000 ease-out"
                            />
                        </svg>
                        {/* Center Text */}
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                            <span className="text-4xl font-bold text-gray-900">{readinessScore}</span>
                            <span className="text-sm text-gray-500 font-medium">/ 100</span>
                        </div>
                    </div>
                    <p className="mt-4 text-sm font-medium text-gray-500 uppercase tracking-wide">Readiness Score</p>
                </CardContent>
            </Card>

            {/* 2. Skill Breakdown (Radar Chart) */}
            <Card className="flex flex-col">
                <CardHeader>
                    <CardTitle>Skill Breakdown</CardTitle>
                </CardHeader>
                <CardContent className="flex-1 min-h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <RadarChart cx="50%" cy="50%" outerRadius="80%" data={skillData}>
                            <PolarGrid stroke="#e5e7eb" />
                            <PolarAngleAxis dataKey="subject" tick={{ fill: '#4b5563', fontSize: 12 }} />
                            <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                            <Radar
                                name="Skills"
                                dataKey="A"
                                stroke="#4f46e5"
                                fill="#818cf8"
                                fillOpacity={0.6}
                            />
                        </RadarChart>
                    </ResponsiveContainer>
                </CardContent>
            </Card>

            {/* 3. Continue Practice */}
            <Card>
                <CardHeader>
                    <CardTitle>Continue Practice</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <h4 className="text-lg font-semibold text-gray-900">Dynamic Programming</h4>
                            <p className="text-sm text-gray-500">Last practiced 2 hours ago</p>
                        </div>
                        <div className="bg-indigo-100 p-2 rounded-full">
                            <Play className="h-5 w-5 text-indigo-600 fill-current" />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                            <span className="text-gray-600">Progress</span>
                            <span className="font-medium text-gray-900">3 / 10</span>
                        </div>
                        <Progress value={30} className="h-2" />
                    </div>
                    <button className="mt-6 w-full bg-indigo-600 text-white py-2 px-4 rounded-md hover:bg-indigo-700 transition-colors text-sm font-medium">
                        Continue Session
                    </button>
                </CardContent>
            </Card>

            {/* 4. Weekly Goals */}
            <Card>
                <CardHeader>
                    <CardTitle>Weekly Goals</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="mb-6">
                        <div className="flex justify-between items-end mb-2">
                            <span className="text-sm font-medium text-gray-500">Problems Solved</span>
                            <span className="text-2xl font-bold text-gray-900">12 <span className="text-base font-normal text-gray-400">/ 20</span></span>
                        </div>
                        <Progress value={(12 / 20) * 100} className="h-2" />
                    </div>

                    <div className="flex justify-between items-center px-2">
                        {weekDays.map((day, index) => (
                            <div key={index} className="flex flex-col items-center gap-2">
                                <div
                                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium transition-colors ${activeDays[index]
                                            ? 'bg-indigo-600 text-white'
                                            : 'bg-gray-100 text-gray-400'
                                        }`}
                                >
                                    {activeDays[index] ? '✓' : ''}
                                </div>
                                <span className="text-xs text-gray-500">{day}</span>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>

            {/* 5. Upcoming Assessments (Spans full width on desktop if odd number of items, or just part of flow) */}
            <Card className="md:col-span-2">
                <CardHeader>
                    <CardTitle>Upcoming Assessments</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        {[
                            { title: "DSA Mock Test", time: "Tomorrow, 10:00 AM", type: "Technical" },
                            { title: "System Design Review", time: "Wed, 2:00 PM", type: "Review" },
                            { title: "HR Interview Prep", time: "Friday, 11:00 AM", type: "Behavioral" }
                        ].map((assessment, i) => (
                            <div key={i} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-100 hover:border-indigo-100 transition-colors">
                                <div className="flex items-center gap-4">
                                    <div className={`w-2 h-2 rounded-full ${assessment.type === 'Technical' ? 'bg-indigo-500' :
                                            assessment.type === 'Review' ? 'bg-orange-500' : 'bg-green-500'
                                        }`} />
                                    <div>
                                        <h4 className="font-medium text-gray-900">{assessment.title}</h4>
                                        <p className="text-sm text-gray-500">{assessment.time}</p>
                                    </div>
                                </div>
                                <button className="text-sm text-indigo-600 font-medium hover:text-indigo-700 px-3 py-1 rounded hover:bg-indigo-50 transition-colors">
                                    View Details
                                </button>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>

        </div>
    );
}
