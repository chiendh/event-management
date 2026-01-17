import { prisma } from '@/lib/db';

export default async function AdminDashboard() {
    const userCount = await prisma.user.count();
    const eventCount = await prisma.event.count();
    const activeEvent = await prisma.event.findFirst({
        where: { status: 'ACTIVE' },
        include: {
            _count: {
                select: { contests: true }
            }
        }
    });

    // Calculate total votes (mock or real agg)
    const totalVotes = await prisma.submissionVote.count();

    return (
        <div className="space-y-8">
            <header>
                <h1 className="text-3xl font-bold text-slate-900">Dashboard Overview</h1>
                <p className="text-slate-500 mt-2">Welcome back to HTSC Event Admin Panel.</p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {/* Active Event Card */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4 opacity-10 text-6xl">📅</div>
                    <div className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-2">Active Event</div>
                    <div className="text-xl font-bold text-slate-900 truncate mb-1">
                        {activeEvent?.title || 'No Active Event'}
                    </div>
                    {activeEvent ? (
                        <div className="flex gap-2 mt-auto pt-4">
                            <span className="bg-green-100 text-green-700 text-xs font-bold px-2 py-1 rounded-full">Active</span>
                            <span className="bg-slate-100 text-slate-600 text-xs font-bold px-2 py-1 rounded-full">{activeEvent._count.contests} Contests</span>
                        </div>
                    ) : (
                        <div className="mt-auto pt-4 text-slate-400 text-sm">Create an event to start</div>
                    )}
                </div>

                {/* Users Card */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col">
                    <div className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-2">Total Employees</div>
                    <div className="text-4xl font-black text-slate-900 mt-1">{userCount}</div>
                    <div className="mt-auto pt-4 text-green-600 text-sm font-bold flex items-center gap-1">
                        <span>↑</span> <span>Synced from LDAP</span>
                    </div>
                </div>

                {/* Votes Card */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col">
                    <div className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-2">Total Votes Received</div>
                    <div className="text-4xl font-black text-blue-600 mt-1">{totalVotes}</div>
                    <div className="mt-auto pt-4 text-slate-400 text-sm">Across all active contests</div>
                </div>

                {/* Lucky Draw Card */}
                <div className="bg-gradient-to-br from-yellow-500 to-amber-600 p-6 rounded-2xl shadow-lg border border-transparent flex flex-col text-white">
                    <div className="text-white/80 text-xs font-bold uppercase tracking-wider mb-2">Quick Action</div>
                    <div className="text-lg font-bold mt-1 mb-4">Launch Lucky Draw</div>
                    <button className="mt-auto bg-white/20 hover:bg-white/30 text-white font-bold py-2 px-4 rounded-lg transition-colors text-sm w-full text-center">
                        Open Control Panel
                    </button>
                </div>
            </div>

            {/* Recent Activity Section (Placeholder) */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                    <h3 className="font-bold text-slate-900 mb-4">Recent System Logs</h3>
                    <div className="space-y-4">
                        {[1, 2, 3].map(i => (
                            <div key={i} className="flex gap-4 items-start pb-4 border-b border-slate-50 last:border-0 last:pb-0">
                                <div className="size-2 rounded-full bg-slate-300 mt-2 shrink-0" />
                                <div>
                                    <p className="text-sm text-slate-600">System generated seed data.</p>
                                    <p className="text-xs text-slate-400 mt-1">2 minutes ago</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                    <h3 className="font-bold text-slate-900 mb-4">Quick Links</h3>
                    <ul className="space-y-3">
                        <li><a href="#" className="flex justify-between text-sm text-slate-600 hover:text-blue-600 font-medium p-2 hover:bg-slate-50 rounded-lg transition"><span>New Event</span> <span>+</span></a></li>
                        <li><a href="#" className="flex justify-between text-sm text-slate-600 hover:text-blue-600 font-medium p-2 hover:bg-slate-50 rounded-lg transition"><span>Manage Users</span> <span>→</span></a></li>
                        <li><a href="#" className="flex justify-between text-sm text-slate-600 hover:text-blue-600 font-medium p-2 hover:bg-slate-50 rounded-lg transition"><span>Export Data</span> <span>↓</span></a></li>
                    </ul>
                </div>
            </div>
        </div>
    )
}
