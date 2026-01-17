import { redirect } from 'next/navigation';

export default function Home() {
    // Redirect to the latest event (2026 as per seed data)
    // Logic could be improved to fetch latest active event dynamically
    redirect('/events/2026');
}
