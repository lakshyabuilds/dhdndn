import { ArrowUpRight } from 'lucide-react';

export const metadata = {
  title: 'Frame not found',
};

export default function NotFound() {
  return (
    <main className="relative flex min-h-[100svh] flex-col justify-center overflow-hidden bg-ink">
      <div className="absolute inset-0 bg-[radial-gradient(100%_80%_at_50%_0%,#17171c_0%,#0a0a0d_60%,#050506_100%)]" />
      <div className="shell relative">
        <p className="eyebrow mb-4">Error 404</p>
        <h1 className="display-xl max-w-3xl text-bone">This frame was cut.</h1>
        <p className="body-copy mt-5 max-w-md">
          The page you were looking for is not in the edit. Head back to the studio reel.
        </p>
        <a href="/" className="btn-primary mt-8 w-full sm:w-auto">
          Back to Techiral
          <ArrowUpRight className="h-4 w-4" />
        </a>
      </div>
    </main>
  );
}
