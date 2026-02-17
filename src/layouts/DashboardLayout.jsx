import { Outlet, NavLink, useLocation } from "react-router-dom";
import { LayoutDashboard, Code, FileText, BookOpen, User, Menu } from "lucide-react";
import { useState } from "react";

export default function DashboardLayout() {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const location = useLocation();

    const navItems = [
        { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
        { name: "Practice", path: "/dashboard/practice", icon: Code },
        { name: "Assessments", path: "/dashboard/assessments", icon: FileText },
        { name: "Resources", path: "/dashboard/resources", icon: BookOpen },
        { name: "Profile", path: "/dashboard/profile", icon: User },
    ];

    // Derive title from current path
    const currentTitle = navItems.find((item) => item.path === location.pathname)?.name || "Dashboard";

    return (
        <div className="flex h-screen bg-gray-50 font-sans">
            {/* Sidebar (Desktop) */}
            <aside className="w-64 bg-white border-r border-gray-200 hidden md:flex flex-col shadow-sm z-10 transition-all duration-300">
                <div className="h-16 flex items-center px-6 border-b border-gray-200 bg-indigo-600">
                    <span className="text-xl font-bold text-white">Placement Prep</span>
                </div>
                <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
                    {navItems.map((item) => (
                        <NavLink
                            key={item.name}
                            to={item.path}
                            end={item.path === "/dashboard"}
                            className={({ isActive }) =>
                                `flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-all duration-200 group ${isActive
                                    ? "bg-indigo-50 text-indigo-700 shadow-sm"
                                    : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                                }`
                            }
                        >
                            <item.icon className={`mr-3 h-5 w-5 transition-colors ${location.pathname === item.path ? 'text-indigo-600' : 'text-gray-400 group-hover:text-gray-600'}`} />
                            {item.name}
                        </NavLink>
                    ))}
                </nav>
                <div className="p-4 border-t border-gray-200 bg-gray-50">
                    <div className="flex items-center">
                        <div className="h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold border-2 border-white shadow-sm">
                            JD
                        </div>
                        <div className="ml-3">
                            <p className="text-sm font-semibold text-gray-800">John Doe</p>
                            <p className="text-xs text-gray-500">Student Account</p>
                        </div>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <div className="flex-1 flex flex-col overflow-hidden relative">
                {/* Header */}
                <header className="bg-white border-b border-gray-200 h-16 flex items-center justify-between px-6 shadow-sm z-20">
                    <div className="flex items-center">
                        <button
                            className="md:hidden mr-4 text-gray-500 hover:text-gray-700 p-1 rounded-md"
                            onClick={() => setSidebarOpen(!sidebarOpen)}
                        >
                            <Menu size={24} />
                        </button>
                        <h1 className="text-xl font-bold text-gray-800">{currentTitle}</h1>
                    </div>
                    <div className="flex items-center space-x-4">
                        {/* Avatar visible on mobile header if needed, or other actions */}
                    </div>
                </header>

                {/* Mobile Sidebar Overlay */}
                {sidebarOpen && (
                    <div
                        className="fixed inset-0 z-40 bg-gray-600 bg-opacity-75 md:hidden"
                        onClick={() => setSidebarOpen(false)}
                    ></div>
                )}

                {/* Mobile Sidebar */}
                <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-xl transform transition-transform duration-300 ease-in-out md:hidden ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                    <div className="h-16 flex items-center px-6 bg-indigo-600 text-white font-bold text-xl">
                        Placement Prep
                    </div>
                    <nav className="px-4 py-4 space-y-1">
                        {navItems.map((item) => (
                            <NavLink
                                key={item.name}
                                to={item.path}
                                onClick={() => setSidebarOpen(false)}
                                className={({ isActive }) =>
                                    `flex items-center px-4 py-3 text-base font-medium rounded-md ${isActive
                                        ? "bg-indigo-50 text-indigo-700"
                                        : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                                    }`
                                }
                            >
                                <item.icon className="mr-4 h-6 w-6 text-gray-400" />
                                {item.name}
                            </NavLink>
                        ))}
                    </nav>
                </aside>

                {/* Scrollable Content Area */}
                <main className="flex-1 overflow-y-auto p-6 md:p-8 bg-gray-50">
                    <div className="max-w-7xl mx-auto">
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
}
