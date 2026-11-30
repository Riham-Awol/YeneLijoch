import { Link } from 'react-router';
import { ShieldAlert } from 'lucide-react';

export function ForbiddenPage() {
  return (
    <div className="grid min-h-[60vh] place-items-center text-center">
      <div>
        <ShieldAlert className="mx-auto size-14 text-berbere-500" aria-hidden />
        <h1 className="mt-3 text-2xl font-extrabold">You don't have access to this page</h1>
        <p className="mt-2 text-ink-muted">Ask a Super Administrator if you need this permission.</p>
        <Link to="/" className="mt-6 inline-flex rounded-full bg-brand-500 px-5 py-2.5 font-bold text-white hover:bg-brand-600">Back to dashboard</Link>
      </div>
    </div>
  );
}
