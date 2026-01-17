import { GlassCard } from '@/components/ui/glass-card';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

interface Candidate {
    id: string;
    fullName: string;
    department?: string | null;
    voteCount?: number;
    isVoted?: boolean;
}

interface VotingCardProps {
    candidate: Candidate;
    onVote?: (id: string) => void;
    disabled?: boolean;
}

export function VotingCard({ candidate, onVote, disabled }: VotingCardProps) {
    return (
        <GlassCard className="flex flex-col items-center text-center p-6 gap-4 group hover:bg-white/5 transition-all">
            {/* Avatar Placeholder */}
            <div className="size-24 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center text-2xl font-bold border border-white/10 shadow-glow-teal group-hover:scale-105 transition-transform duration-300">
                {candidate.fullName.charAt(0)}
            </div>

            <div>
                <h4 className="font-bold text-lg font-display">{candidate.fullName}</h4>
                <p className="text-sm text-white/50">{candidate.department || 'N/A'}</p>
            </div>

            {candidate.voteCount !== undefined && (
                <Badge variant="gold" className="mt-1">
                    {candidate.voteCount} Votes
                </Badge>
            )}

            <Button
                variant="primary"
                className={cn("w-full mt-2", candidate.isVoted && "bg-gray-600 hover:bg-gray-700")}
                disabled={disabled || candidate.isVoted}
                onClick={() => onVote?.(candidate.id)}
            >
                {candidate.isVoted ? 'Voted' : 'Vote'}
            </Button>
        </GlassCard>
    );
}
