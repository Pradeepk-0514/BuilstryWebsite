import type { SiteCopy } from "../data/translations";

interface CookiesPageProps {
  copy: SiteCopy["cookiesPolicyPage"];
}

export function CookiesPage({ copy }: CookiesPageProps) {
  return (
    <div
      className="section-prlx section-with-standard-margins cookies"
      style={{ opacity: 1, pointerEvents: "auto" }}
    >
      <h1 className="cookies-head">{copy.heading}</h1>

      <div className="subsection-middlewide wysiwyg-editor">
        <p>{copy.intro}</p>

        {copy.sections.map((section) => (
          <div key={section.heading}>
            <h2>{section.heading}</h2>

            {section.paragraphs?.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}

            {section.bullets && (
              <ul>
                {section.bullets.map((bullet, idx) => (
                  <li key={idx}>
                    {bullet.bold && <strong>{bullet.bold}</strong>}
                    {bullet.text}
                  </li>
                ))}
              </ul>
            )}

            {section.emailLink && (
              <p>
                <a href={`mailto:${section.emailLink}`}>{section.emailLink}</a>
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
