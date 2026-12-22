import { ORDIX_ASSETS } from "../assets/assets";
import type { SiteCopy } from "../data/translations";
import { buildRoute } from "../lib/router";
import type { Lang } from "../types/site";

interface NotFoundPageProps {
  lang: Lang;
  copy: SiteCopy["notFound"];
  onNavigate: (href: string) => void;
}

export function NotFoundPage({
  lang,
  copy,
  onNavigate,
}: NotFoundPageProps) {
  const homeHref = buildRoute("home", lang);

  return (
    <main className="e404-main">
      <div className="e404-img-wrap">
        <video
          className="prlx magic-preload"
          src={ORDIX_ASSETS.videos.notFound.mp4}
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
        />
      </div>

      <div className="e404-content">
        <h1 className="e404-error-title poppins-extrabold">{copy.title}</h1>
        <p className="e404-desc">{copy.description}</p>
        <a
          href={homeHref}
          className="e404-btn poppins-extrabold cursor-pointer"
          onClick={(e) => {
            e.preventDefault();
            onNavigate(homeHref);
          }}
        >
          <span className="e404-btn-border" />
          <span className="e404-btn-bg">
            <span />
          </span>
          <div className="e404-btn-txt-wrap">
            <span className="e404-btn-txt">
              <span data-btn={copy.goHome}>{copy.goHome}</span>
            </span>
          </div>
        </a>
      </div>
    </main>
  );
}
