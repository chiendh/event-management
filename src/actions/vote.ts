'use server'

import { prisma } from '@/lib/db';
import { revalidatePath } from 'next/cache';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function voteCandidate(contestId: string, candidateId: string) {
    let userId = '';
    const session = await getServerSession(authOptions);

    if (session?.user?.id) {
        userId = session.user.id;
    } else if (process.env.NODE_ENV === 'development') {
        // Mock user for dev testing without login (fallback)
        // Try to find a user who matches "mock" criteria or just first user
        const mockUser = await prisma.user.findFirst({ where: { isAdmin: false } });
        if (mockUser) userId = mockUser.id;
    }

    if (!userId) {
        return { error: 'Unauthorized' };
    }

    try {
        // Check if contest allows simple voting (Phase 1)

        // Find existing vote
        const existing = await prisma.submissionVote.findFirst({
            where: { contestId, voterId: userId }
        });

        if (existing) {
            // If clicking same candidate -> do nothing or unvote? Use update for now.
            if (existing.candidateId === candidateId) {
                return { success: true, message: 'Already voted for this candidate' };
            }

            // Update vote (Change mind)
            await prisma.submissionVote.update({
                where: { id: existing.id },
                data: { candidateId }
            });
        } else {
            // Create vote
            await prisma.submissionVote.create({
                data: {
                    contestId,
                    candidateId,
                    voterId: userId,
                }
            });
        }

        // Revalidate paths to update UI counts
        revalidatePath('/contests/voting');
        revalidatePath('/admin');

        return { success: true };
    } catch (error) {
        console.error('Vote error:', error);
        return { error: 'Failed to submit vote' };
    }
}
