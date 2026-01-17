'use client';

import { useEffect, useState } from 'react';
import { GlassCard } from '@/components/ui/glass-card';

interface CountdownProps {
    targetDate: Date | string;
}

export function EventCountdown({ targetDate }: CountdownProps) {
    const [timeLeft, setTimeLeft] = useState({
        days: 0,
        hours: 0,
        minutes: 0,
        seconds: 0,
    });

    useEffect(() => {
        const target = new Date(targetDate).getTime();

        const interval = setInterval(() => {
            const now = new Date().getTime();
            const difference = target - now;

            if (difference > 0) {
                setTimeLeft({
                    days: Math.floor(difference / (1000 * 60 * 60 * 24)),
                    hours: Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
                    minutes: Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60)),
                    seconds: Math.floor((difference % (1000 * 60)) / 1000),
                });
            } else {
                clearInterval(interval);
                setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
            }
        }, 1000);

        return () => clearInterval(interval);
    }, [targetDate]);

    const timeUnits = [
        { label: 'Days', value: timeLeft.days },
        { label: 'Hours', value: timeLeft.hours },
        { label: 'Minutes', value: timeLeft.minutes },
        { label: 'Seconds', value: timeLeft.seconds },
    ];

    return (
        <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {timeUnits.map((unit) => (
                <GlassCard key={unit.label} className="text-center py-6">
                    <p className="text-4xl md:text-5xl font-black text-primary mb-1 font-display">
                        {String(unit.value).padStart(2, '0')}
                    </p>
                    <p className="text-[10px] md:text-xs uppercase tracking-[0.2em] text-white/40 font-bold">
                        {unit.label}
                    </p>
                </GlassCard>
            ))}
        </section>
    );
}
