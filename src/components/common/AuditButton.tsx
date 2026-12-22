interface AuditButtonProps {
  href: string;
  label: string;
  title?: string;
  className?: string;
  isActive?: boolean;
  onNavigate: (href: string) => void;
}

export function AuditButton({
  href,
  label,
  title,
  className = "",
  isActive = false,
  onNavigate,
}: AuditButtonProps) {
  return (
    <a
      href={href}
      className={`mp-hero-cta poppins-extrabold cursor-pointer magic-link ${className} ${isActive ? "act" : ""}`.trim()}
      data-title={title ?? label}
      onClick={(e) => {
        e.preventDefault();
        onNavigate(href);
      }}
    >
      <span className="mp-hero-cta-border" />
      <span className="mp-hero-cta-bg">
        <span />
      </span>
      <div className="mp-hero-cta-txt-wrap">
        <span className="mp-hero-cta-txt">
          <span data-btn={label}>{label}</span>
        </span>
      </div>
      <svg className="burst-svg right" viewBox="0 0 18 42" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <line className="burst-line top" x1="2" y1="10.8" x2="10" y2="6.1" />
        <line className="burst-line middle" x1="6" y1="21" x2="12.3" y2="21" />
        <line className="burst-line bottom" x1="2" y1="31.2" x2="10" y2="35.9" />
      </svg>
      <svg className="burst-svg left" viewBox="0 0 18 42" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <line className="burst-line top" x1="16" y1="10.8" x2="8" y2="6.1" />
        <line className="burst-line middle" x1="12" y1="21" x2="5.7" y2="21" />
        <line className="burst-line bottom" x1="16" y1="31.2" x2="8" y2="35.9" />
      </svg>
    </a>
  );
}
