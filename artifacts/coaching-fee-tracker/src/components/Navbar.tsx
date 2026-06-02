import { Link } from "wouter";
import { BookOpen } from "lucide-react";

export function Navbar() {
  return (
    <nav className="bg-primary text-primary-foreground border-b px-6 py-4 shadow-sm" data-testid="navbar">
      <div className="max-w-6xl mx-auto flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-semibold text-lg hover:opacity-90 transition-opacity" data-testid="link-home">
          <BookOpen className="w-5 h-5" />
          <span>Coaching Fee Tracker</span>
        </Link>
        <div className="flex items-center gap-4">
          <Link href="/" className="text-sm hover:underline" data-testid="link-dashboard">Dashboard</Link>
          <Link href="/students/add" className="text-sm font-medium bg-white text-primary px-4 py-2 rounded-md hover:bg-white/90 transition-colors shadow-sm" data-testid="link-add-student">
            Add Student
          </Link>
        </div>
      </div>
    </nav>
  );
}
