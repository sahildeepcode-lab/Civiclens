import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export function NotFoundPage() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4 py-20">
      <div className="text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-royal/10 text-royal">
          <Compass className="h-8 w-8" />
        </span>
        <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-navy-900">Page not found</h1>
        <p className="mx-auto mt-3 max-w-md text-slate-600">
          The page you are looking for does not exist or may have moved.
        </p>
        <div className="mt-8 flex justify-center gap-4">
          <Link to="/"><Button>Back to home</Button></Link>
          <Link to="/explore"><Button variant="secondary">Explore issues</Button></Link>
        </div>
      </div>
    </div>
  );
}
