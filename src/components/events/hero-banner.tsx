import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { type Event as PrismaEvent } from '@prisma/client'; // Assuming types are generated

// Partial helper type
type EventWithDetails = Pick<PrismaEvent, 'title' | 'description' | 'bannerUrl' | 'eventDate' | 'location'>;

export function HeroBanner({ event }: { event: EventWithDetails }) {
    return (
        <section className="relative overflow-hidden rounded-3xl bg-surface-dark min-h-[440px] flex items-end p-8 md:p-12 mb-8 group">
            {/* Background Image */}
            <div className="absolute inset-0 z-0">
                <div
                    className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
                    style={{ backgroundImage: `url('${event.bannerUrl || '/images/hero-placeholder.jpg'}')` }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-background-dark via-background-dark/60 to-transparent z-10" />
            </div>

            {/* Content */}
            <div className="relative z-20 w-full max-w-3xl flex flex-col gap-6">
                <div className="flex flex-col gap-2">
                    <span className="inline-flex items-center gap-2 px-3 py-1 bg-primary text-white text-[10px] font-bold uppercase tracking-widest rounded-full self-start mb-2">
                        <span className="animate-pulse w-2 h-2 bg-white rounded-full"></span>
                        Coming Soon
                    </span>
                    <h2 className="text-4xl md:text-6xl font-black leading-tight tracking-tight font-display">
                        {event.title}
                    </h2>
                    <p className="text-lg text-white/80 max-w-2xl">{event.description}</p>
                </div>

                {/* Info */}
                <div className="flex flex-wrap gap-6 text-sm md:text-base font-medium text-white/80">
                    {event.eventDate && (
                        <div className="flex items-center gap-2">
                            {/* Icon calendar */}
                            <span>{new Date(event.eventDate).toLocaleDateString()}</span>
                        </div>
                    )}
                    {event.location && (
                        <div className="flex items-center gap-2">
                            {/* Icon location */}
                            <span>{event.location}</span>
                        </div>
                    )}
                </div>

                <div className="flex gap-4">
                    <Button variant="primary" size="lg" className="glow-teal">
                        Register Attendance
                    </Button>
                    <Button variant="glass" size="lg">
                        View Agenda
                    </Button>
                </div>
            </div>
        </section>
    )
}
