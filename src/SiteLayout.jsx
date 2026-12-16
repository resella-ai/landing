import { useState, useEffect } from "react";
import brandWordmark from "./assets/resella-wordmark.png";
import headerLogo from "./assets/resella-wordmark-web.png";
const appUrl = "https://resella.meeda.it";
const affiliateCode = typeof window === "undefined"
  ? ""
  : new URLSearchParams(window.location.search).get("ref")?.trim() ?? "";
export const appEntryUrl = affiliateCode
  ? `${appUrl}/login.html?ref=${encodeURIComponent(affiliateCode)}`
  : appUrl;

export function Arrow({ className = "" }) {
  return <svg className={className} aria-hidden="true" viewBox="0 0 32 16" fill="none"><path d="M1 8h27m-7-7 8 7-8 7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

export function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const isHomePage = window.location.pathname === "/";

  useEffect(() => {
    const updateScrollState = () => {
      const scrollY = window.scrollY;
      setIsScrolled((wasScrolled) => wasScrolled ? scrollY > 4 : scrollY > 16);
    };
    updateScrollState();
    window.addEventListener("scroll", updateScrollState, { passive: true });
    return () => window.removeEventListener("scroll", updateScrollState);
  }, []);

  return (
    <header className={`site-header${isScrolled ? " is-scrolled" : ""}`} id="inizio">
      <div className="header-row frame">
        <a className="brand" href={isHomePage ? "#inizio" : "/"} aria-label="Resella, torna all'inizio">
          <img className="brand-logo" src={headerLogo} width="320" height="107" alt="" />
        </a>
        <nav aria-label="Navigazione principale">
          <a href={isHomePage ? "#risultati" : "/#risultati"}>Risultati</a>
          <a href={isHomePage ? "#come-funziona" : "/#come-funziona"}>Come funziona</a>
        </nav>
        <a className="action header-action" href={appEntryUrl}>
          Prova ora
        </a>
      </div>
    </header>
  );
}

function FooterColumn({ title, links, className = "" }) {
  return (
    <nav className={`site-footer-column ${className}`} aria-label={title}>
      <h2>{title}</h2>
      <ul>
        {links.map(({ label, href, external = false }) => (
          <li key={label}>
            <a href={href} target={external ? "_blank" : undefined} rel={external ? "noreferrer" : undefined}>
              {label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function FooterSocialMark({ name }) {
  const icons = {
    X: <path d="M18.901 1.153h3.68l-8.04 9.186 9.458 12.508h-7.406l-5.8-7.584-6.64 7.584H.47l8.6-9.83L0 1.153h7.594l5.243 6.931zm-1.29 19.49h2.039L6.486 3.24H4.298z" />,
    Instagram: <><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="2" /><circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" strokeWidth="2" /><circle cx="17.6" cy="6.5" r="1.1" /></>,
    LinkedIn: <><rect x="2" y="2" width="20" height="20" rx="2.2" /><path d="M6.4 10h2.4v7.3H6.4zm1.2-3.6a1.4 1.4 0 1 1 0 2.8 1.4 1.4 0 0 1 0-2.8Zm3.1 3.6H13v1h.03c.35-.65 1.22-1.33 2.5-1.33 2.67 0 3.17 1.76 3.17 4.05v3.58h-2.43v-3.17c0-.76-.02-1.74-1.06-1.74-1.06 0-1.22.83-1.22 1.68v3.23h-2.43z" fill="white" /></>,
    GitHub: <path d="M12 .7a11.3 11.3 0 0 0-3.58 22.02c.57.1.78-.25.78-.55v-2.13c-3.17.69-3.84-1.35-3.84-1.35-.52-1.32-1.27-1.67-1.27-1.67-1.04-.71.08-.7.08-.7 1.15.08 1.75 1.18 1.75 1.18 1.02 1.74 2.67 1.24 3.32.95.1-.74.4-1.24.73-1.53-2.53-.29-5.2-1.27-5.2-5.63 0-1.24.45-2.27 1.18-3.07-.12-.29-.51-1.45.11-3.03 0 0 .96-.31 3.14 1.17a10.9 10.9 0 0 1 5.72 0c2.18-1.48 3.14-1.17 3.14-1.17.62 1.58.23 2.74.11 3.03.74.8 1.18 1.83 1.18 3.07 0 4.37-2.67 5.34-5.22 5.62.41.35.78 1.04.78 2.1v3.16c0 .3.2.66.79.55A11.3 11.3 0 0 0 12 .7Z" />,
    Trustpilot: <path d="M17.227 16.67l2.19 6.742-7.413-5.388 5.223-1.354zM24 9.31h-9.165L12.005.589l-2.84 8.723L0 9.3l7.422 5.397-2.84 8.714 7.422-5.388 4.583-3.326L24 9.311z" />,
  };

  return <span className="site-footer-social-mark" role="img" aria-label={name} title={name}><svg viewBox="0 0 24 24" aria-hidden="true">{icons[name]}</svg></span>;
}

const serviceStatusLabels = {
  operational: "Tutti i servizi operativi",
  degraded: "Servizi parzialmente degradati",
  downtime: "Disservizio in corso",
  maintenance: "Manutenzione in corso",
};

function ServiceStatusBadge() {
  const [state, setState] = useState("unknown");
  useEffect(() => {
    let active = true;
    let controller;
    let pending = false;
    async function refresh() {
      if (document.hidden || pending) return;
      pending = true;
      controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 8000);
      try {
        const response = await fetch("https://status.getresella.it/index.json", {
          signal: controller.signal, credentials: "omit", cache: "no-store",
        });
        if (!response.ok) throw new Error("Status unavailable");
        const payload = await response.json();
        const nextState = payload?.data?.attributes?.aggregate_state;
        if (active) setState(Object.hasOwn(serviceStatusLabels, nextState) ? nextState : "unknown");
      } catch {
        if (active) setState("unknown");
      } finally {
        clearTimeout(timeout);
        pending = false;
      }
    }
    refresh();
    const interval = setInterval(refresh, 60000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      active = false;
      clearInterval(interval);
      controller?.abort();
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);
  return (
    <a className="site-footer-status-badge" data-state={state}
      href="https://status.getresella.it" target="_blank" rel="noopener noreferrer"
      title="Stato dei servizi Resella · si apre in una nuova scheda">
      <span className="site-footer-status-dot" aria-hidden="true" />
      {serviceStatusLabels[state] || "Stato dei servizi"}
    </a>
  );
}

export function Footer() {
  const year = new Date().getFullYear();
  const isHomePage = window.location.pathname === "/";
  const homeAnchor = (href) => href.startsWith("#") && !isHomePage ? "/" + href : href;

  return (
    <footer className="site-footer">
      <div className="site-footer-frame frame">
        <div className="site-footer-card">
          <div className="site-footer-main">
            <div className="site-footer-brand">
              <a href="#inizio" aria-label="Resella, torna all'inizio">
                <img src={headerLogo} loading="lazy" alt="Resella" />
              </a>
              <p>Trasforma le tue foto in immagini e descrizioni professionali, pronte per i tuoi annunci.</p>
              <div className="site-footer-socials">
                <a
                  href="https://www.instagram.com/getresella.it/"
                  target="_blank"
                  rel="noreferrer"
                  className="site-footer-social-link"
                  aria-label="Instagram @getresella.it"
                >
                  <FooterSocialMark name="Instagram" />
                  <span>@getresella.it</span>
                </a>
                <a
                  href="https://www.trustpilot.com/review/resella.meeda.it"
                  target="_blank"
                  rel="noreferrer"
                  className="site-footer-social-link"
                  aria-label="Trustpilot"
                >
                  <FooterSocialMark name="Trustpilot" />
                  <span>Trustpilot</span>
                </a>
              </div>
            </div>

            <FooterColumn
              title="Prodotto"
              links={[
                { label: "Come funziona", href: homeAnchor("#come-funziona") },
                { label: "Risultati", href: homeAnchor("#risultati") },
                { label: "Reality+", href: "/reality-plus/" },
                { label: "Scanner prezzi", href: "/scanner-prezzi/" },
                { label: "Modifica foto", href: "/modifica-foto-ai/" },
                { label: "Depop Fold", href: homeAnchor("#depop-fold") },
                { label: "Foto indossate", href: "/foto-vestiti-indossati-ai/" },
                { label: "Foto di capi stesi", href: "/foto-vestiti-stesi-ai/" },
                { label: "Descrizioni Vinted", href: "/generatore-descrizioni-vinted/" },
                { label: "Alternativa a Photoroom", href: "/alternativa-photoroom/" },
                { label: "Prova Resella", href: appEntryUrl },
              ]}
            />
            <FooterColumn
              title="Risorse"
              links={[
                { label: "Foto per Vinted", href: "/foto-prodotti-vinted/" },
                { label: "Come scattare le foto", href: "/come-fare-foto-per-vinted/" },
                { label: "Vinted e foto AI", href: "/foto-vinted-ai/" },
                { label: "Foto per Depop", href: "/foto-prodotti-depop/" },
                { label: "Cos\u0027è Resella", href: "/cos-e-resella/" },
                { label: "Informazioni legali", href: "https://resella.meeda.it/legal.html" },
                { label: "Policy AI", href: "https://resella.meeda.it/ai-policy.html" },
                { label: "Supporto", href: "mailto:app.resella.ai@gmail.com" },
                { label: "Trustpilot", href: "https://www.trustpilot.com/review/resella.meeda.it", external: true },
              ]}
            />
            <FooterColumn
              title="Azienda"
              className="site-footer-company"
              links={[
                { label: "Chi gestisce Resella", href: "https://resella.meeda.it/legal-notice.html" },
                { label: "Contatti", href: "mailto:app.resella.ai@gmail.com" },
                { label: "Novità · Depop Fold", href: "/novita/depop-fold/" },
                { label: "Genesis Vintage", href: "https://genesisvintage.it/", external: true },
                { label: "Meeda Studio", href: "https://meeda.it/", external: true },
              ]}
            />
          </div>

          <div className="site-footer-bottom">
            <p>© {year} Resella. Tutti i diritti riservati.</p>
            <nav aria-label="Informazioni legali">
              <a href="/elimina-account/">Eliminazione account</a>
              <a href="https://resella.meeda.it/privacy.html">Privacy</a>
              <a href="https://resella.meeda.it/terms.html">Termini</a>
              <a href="https://resella.meeda.it/cookie.html">Cookie</a>
              <a href="https://resella.meeda.it/ai-policy.html">Policy AI</a>
            </nav>
            <ServiceStatusBadge />
          </div>
        </div>
        <img className="site-footer-watermark" loading="lazy" src={brandWordmark} alt="" aria-hidden="true" />
      </div>
    </footer>
  );
}
