import { Link } from 'react-router-dom';

function NotFoundPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4">
      <div className="rounded-3xl bg-white p-10 shadow-xl ring-1 ring-slate-200">
        <h1 className="text-5xl font-bold text-slate-900">404</h1>
        <p className="mt-4 text-lg text-slate-600">Page not found.</p>
        <Link className="mt-6 inline-flex rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-700" to="/">
          Back to Homepage
        </Link>
      </div>
    </div>
  );
}

export default NotFoundPage;
