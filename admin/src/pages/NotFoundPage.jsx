import { Link } from 'react-router';

export function NotFoundPage() {
  return (
    <div className="grid min-h-[60vh] place-items-center text-center">
      <div>
        <div className="text-7xl font-extrabold text-sun-500">404</div>
        <h1 className="mt-2 text-2xl font-extrabold">Page not found</h1>
        <p className="mt-2 text-ink-muted">The page you are looking for does not exist.</p>
        <Link to="/" className="mt-6 inline-flex rounded-full bg-brand-500 px-5 py-2.5 font-bold text-white hover:bg-brand-600">
          Back to dashboard
        </Link>
      </div>
    </div>
  );
}
