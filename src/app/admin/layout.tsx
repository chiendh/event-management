import React from 'react';
import Link from 'next/link';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="min-h-screen bg-[#f4f6f8] text-slate-800 flex font-sans">
            {/* Sidebar */}
            <aside className="w-64 bg-white border-r border-slate-200 flex flex-col fixed inset-y-0 z-50">
                <div className="p-6 border-b border-slate-100">
                    <span className="text-2xl font-black text-slate-900 tracking-tighter">HTSC<span className="text-blue-600">Admin</span></span>
                </div>
                <nav className="flex-1 p-4 space-y-1">
                    <Link href="/admin" className="flex items-center gap-3 px-4 py-3 rounded-lg bg-slate-50 text-slate-900 font-bold border border-slate-100">
                        <span>📊</span> Dashboard
                    </Link>
                    <div className="pt-4 pb-2 px-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Content</div>
                    <Link href="/admin/events" className="flex items-center gap-3 px-4 py-2.5 rounded-lg text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors">
                        <span>📅</span> Events
                    </Link>
                    <Link href="/admin/contests" className="flex items-center gap-3 px-4 py-2.5 rounded-lg text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors">
                        <span>🏆</span> Contests
                    </Link>

                    <div className="pt-4 pb-2 px-4 text-xs font-bold text-slate-400 uppercase tracking-wider">People</div>
                    <Link href="/admin/users" className="flex items-center gap-3 px-4 py-2.5 rounded-lg text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors">
                        <span>👥</span> Employees
                    </Link>
                    <Link href="/admin/reports" className="flex items-center gap-3 px-4 py-2.5 rounded-lg text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors">
                        <span>📈</span> Reports
                    </Link>
                </nav>
                <div className="p-4 border-t border-slate-100 bg-slate-50">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="size-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold">A</div>
                        <div className="text-sm">
                            <div className="font-bold text-slate-900">Administrator</div>
                            <div className="text-slate-500 text-xs">admin@htsc.com</div>
                        </div>
                    </div>
                    <Link href="/" className="block text-center text-xs font-bold text-blue-600 hover:underline py-2">
                        Exit to Portal
                    </Link>
                </div>
            </aside>

            {/* Main Content Wrapper */}
            <div className="flex-1 ml-64 flex flex-col min-h-screen">
                <main className="flex-1 p-8">
                    {children}
                </main>
            </div>
        </div>
    );
}
