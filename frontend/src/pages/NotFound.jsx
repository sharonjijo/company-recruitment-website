import { Link } from "react-router-dom";
import { Frown } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <Frown className="text-brand-500" size={56} />
      <h1 className="mt-6 text-5xl font-extrabold">404</h1>
      <p className="mt-3 text-slate-500">The page you're looking for doesn't exist.</p>
      <Link to="/" className="btn-primary mt-8">Back to Home</Link>
    </div>
  );
}
