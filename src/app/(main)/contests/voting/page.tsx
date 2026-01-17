import { prisma } from '@/lib/db';
import { VotingCard } from '@/components/contests/voting-card';
import { Button } from '@/components/ui/button';
import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export default async function VotingPage({ searchParams }: { searchParams: { eventId?: string, q?: string } }) {
    const eventId = searchParams.eventId;

    // If no eventId, find active event
    const activeEvent = !eventId
        ? await prisma.event.findFirst({ where: { status: 'ACTIVE' } })
        : await prisma.event.findUnique({ where: { id: eventId } });

    if (!activeEvent) {
        return <div className="p-8 text-center">No active voting contest found.</div>;
    }

    // Find Voting Contest
    const contest = await prisma.contestType.findFirst({
        where: {
            eventId: activeEvent.id,
            typeName: 'FAVORITE_EMPLOYEE' // Assuming this enum value
        }
    });

    if (!contest) {
        return <div className="p-8 text-center text-white/50">Voting is not enabled for this event.</div>;
    }

    // Determine Current User (Session or Mock)
    const session = await getServerSession(authOptions);
    let currentUserId = session?.user?.id;

    // Dev Mock fallback
    if (!currentUserId && process.env.NODE_ENV === 'development') {
        // Logic assumes 'nguyen.van.a' or first non-admin user is the "current user" browsing for demo
        const mockUser = await prisma.user.findFirst({ where: { isAdmin: false } });
        currentUserId = mockUser?.id;
    }

    // Get current user vote to mark "isVoted"
    let userVoteCandidateId = null;
    if (currentUserId) {
        const vote = await prisma.submissionVote.findFirst({
            where: { contestId: contest.id, voterId: currentUserId }
        });
        userVoteCandidateId = vote?.candidateId;
    }

    // Fetch Candidates (Users)
    const query = searchParams.q || '';
    const candidates = await prisma.user.findMany({
        where: {
            isAdmin: false,
            fullName: { contains: query, mode: 'insensitive' }
        },
        take: 50,
        orderBy: { fullName: 'asc' }
    });

    // Fetch Vote Counts (Aggregation)
    const votes = await prisma.submissionVote.groupBy({
        by: ['candidateId'],
        where: { contestId: contest.id },
        _count: {
            _all: true
        }
    });

    const voteMap = new Map();
    votes.forEach((v: any) => voteMap.set(v.candidateId, v._count._all));

    // Determine Top 3 for Leaderboard
    const candidatesWithVotes = candidates.map((c: any) => ({
        ...c,
        voteCount: voteMap.get(c.id) || 0,
        isVoted: c.id === userVoteCandidateId
    })).sort((a: any, b: any) => b.voteCount - a.voteCount);

    const top3 = candidatesWithVotes.slice(0, 3);
    const rest = candidatesWithVotes.slice(3);

    return (
        <div className="flex flex-col gap-8 pb-20">
            <div className="flex justify-between items-center">
                <div>
                    <Link href={`/events/${activeEvent.year}`} className="text-sm text-white/50 hover:text-primary mb-2 inline-block">← Back to Event</Link>
                    <h1 className="text-3xl md:text-4xl font-black font-display text-gradient-gold">{contest.title}</h1>
                    <p className="text-white/70">Vote for the colleague who inspires you the most.</p>
                </div>
                <div className="hidden md:block">
                    {/* Search box placeholder */}
                </div>
            </div>

            {/* Leaderboard Section */}
            {top3.length > 0 && (
                <section className="bg-gradient-to-b from-primary/10 to-transparent p-6 rounded-3xl border border-primary/20">
                    <h2 className="text-xl font-bold mb-6 text-center uppercase tracking-widest text-primary">Live Leaderboard</h2>
                    <div className="flex flex-wrap justify-center gap-4 md:gap-8 items-end">
                        {/* 2nd Place */}
                        {top3[1] && (
                            <div className="order-1 md:order-1 flex flex-col items-center">
                                <div className="size-20 rounded-full bg-surface-dark border-2 border-slate-400 flex items-center justify-center text-xl font-bold mb-2">2nd</div>
                                <div className="text-center">
                                    <p className="font-bold">{top3[1].fullName}</p>
                                    <p className="text-sm text-accent font-bold">{top3[1].voteCount} Votes</p>
                                </div>
                            </div>
                        )}

                        {/* 1st Place */}
                        {top3[0] && (
                            <div className="order-0 md:order-2 flex flex-col items-center -mt-4 relative z-10">
                                <div className="absolute -top-6 text-2xl">👑</div>
                                <div className="size-28 rounded-full bg-surface-dark border-4 border-accent shadow-glow-gold flex items-center justify-center text-3xl font-bold mb-2 text-gradient-gold">1st</div>
                                <div className="text-center scale-110">
                                    <p className="font-bold text-lg">{top3[0].fullName}</p>
                                    <p className="text-base text-accent font-bold">{top3[0].voteCount} Votes</p>
                                </div>
                            </div>
                        )}

                        {/* 3rd Place */}
                        {top3[2] && (
                            <div className="order-2 md:order-3 flex flex-col items-center">
                                <div className="size-20 rounded-full bg-surface-dark border-2 border-orange-700 flex items-center justify-center text-xl font-bold mb-2">3rd</div>
                                <div className="text-center">
                                    <p className="font-bold">{top3[2].fullName}</p>
                                    <p className="text-sm text-accent font-bold">{top3[2].voteCount} Votes</p>
                                </div>
                            </div>
                        )}
                    </div>
                </section>
            )}

            {/* All Candidates Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {candidatesWithVotes.map((user: any) => (
                    <VotingCard
                        key={user.id}
                        contestId={contest.id}
                        candidate={{
                            id: user.id,
                            fullName: user.fullName,
                            department: user.department,
                            voteCount: user.voteCount,
                            isVoted: user.isVoted
                        }}
                    />
                ))}
            </div>
        </div>
    )
}
