import { Link } from 'react-router';
import { Seo } from '../components/ui/Seo.jsx';
import { SofaSvg } from '../three/fallback/SofaSvg.jsx';
import { LetterDrop } from '../components/ui/LetterDrop.jsx';

export default function NotFound() {
  return (
    <>
      <Seo title="Page not found" noindex />
      <section className="wrap flex min-h-[70vh] flex-col items-center justify-center py-16 text-center">
        <LetterDrop text="404" className="display text-[9rem] text-cobalt sm:text-[12rem]" />
        <div className="mx-auto mt-2 h-36 w-full max-w-sm">
          <SofaSvg seats={2} arms="round" legs="wood" fabric={{ hex: '#F5DB84', material: 'velvet' }} pillow="#3A55D6" className="h-full w-full" />
        </div>
        <h2 className="display-sm mt-6 text-3xl">This seat is empty.</h2>
        <p className="mt-2 text-muted">The page you are looking for is not here.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link to="/" className="btn btn-cobalt">
            Go home
          </Link>
          <Link to="/collections" className="btn btn-paper flat">
            See the range
          </Link>
        </div>
      </section>
    </>
  );
}
