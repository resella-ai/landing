import HeroOpening from "./OpeningLab.jsx";
import { Fragment, useState, useEffect, useRef } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { SplitText } from "gsap/SplitText";
import marketVinted from "./assets/reference/market-vinted.svg";
import marketDepop from "./assets/reference/market-depop.webp";
import marketEbay from "./assets/reference/market-ebay.webp";
import marketEtsy from "./assets/reference/market-etsy.webp";
import marketWallapop from "./assets/reference/market-wallapop.svg";
import marketVestiaire from "./assets/reference/market-vestiaire.jpg";
import problemProductVisual from "./assets/reference/problem-listing-product.jpg";
import genesisVintageLogo from "./assets/reference/genesis-vintage.png";
import { Header, Footer, Arrow, appEntryUrl } from "./SiteLayout.jsx";
import { galleryResults } from "./gallery.js";

gsap.registerPlugin(SplitText);

function useSmoothScroll() {
  useEffect(() => {
    const lenis = new Lenis({ autoRaf: true });
    const heroCopy = document.querySelector(".hero-copy");
    const heroPanel = document.querySelector(".hero-panel");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let removeHeroScroll = () => {};
    if (heroCopy && heroPanel && !reduceMotion) {
      const updateHeroMotion = (scrollState) => {
        const progress = Math.min(1, Math.max(0, scrollState.scroll / 210));
        const eased = progress * progress * (3 - 2 * progress);

        heroCopy.style.opacity = String(1 - eased);
        heroCopy.style.transform = `translate3d(0, ${-18 * eased}px, 0) scale(${1 - 0.14 * eased})`;
        heroPanel.style.transform = `translate3d(0, ${-72 * eased}px, 0) scale(${1 + 0.09 * eased})`;
      };

      removeHeroScroll = lenis.on("scroll", updateHeroMotion);
      updateHeroMotion(lenis);
    }

    const handleAnchorClick = (event) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

      const anchor = event.composedPath().find((node) => node instanceof HTMLAnchorElement);
      if (!anchor || anchor.target || anchor.hasAttribute("download")) return;

      const targetUrl = new URL(anchor.href, window.location.href);
      if (
        targetUrl.origin !== window.location.origin ||
        targetUrl.pathname !== window.location.pathname ||
        targetUrl.search !== window.location.search ||
        !targetUrl.hash
      ) return;

      const targetId = decodeURIComponent(targetUrl.hash.slice(1));
      const target = document.getElementById(targetId);
      if (!target) return;

      event.preventDefault();
      if (window.location.hash !== targetUrl.hash) {
        window.history.pushState(null, "", targetUrl.hash);
      }
      lenis.scrollTo(target);
    };

    document.addEventListener("click", handleAnchorClick);
    return () => {
      document.removeEventListener("click", handleAnchorClick);
      removeHeroScroll();
      lenis.destroy();
    };
  }, []);
}

/** Reveals each section once and animates its heading copy with a word split. */
function useScrollReveal() {
  useEffect(() => {
    const els = [...document.querySelectorAll(".reveal, .site-footer-main, .about-resella section, .seo-landing-box p")];
    if (!els.length) return undefined;

    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const splitInstances = new Map();
    const createSplits = () => {
      if (motionPreference.matches) return;

      document.querySelectorAll(".split-title, .split-subtitle").forEach((element) => {
        if (element.closest(".reveal")?.classList.contains("is-visible") || splitInstances.has(element)) return;

        const split = SplitText.create(element, {
          type: "words",
          tag: "span",
          wordsClass: "split-word",
          mask: "words",
          aria: "auto",
        });
        const isSubtitle = element.classList.contains("split-subtitle");
        gsap.set(split.words, { yPercent: isSubtitle ? 45 : 105, opacity: 0 });
        splitInstances.set(element, split);
      });
    };
    const revertSplits = () => {
      splitInstances.forEach((split) => {
        gsap.killTweensOf(split.words);
        split.revert();
      });
      splitInstances.clear();
    };
    createSplits();

    const revealCopy = (container) => {
      if (motionPreference.matches) return;

      container.querySelectorAll(".split-title, .split-subtitle").forEach((element) => {
        const split = splitInstances.get(element);
        if (!split) return;

        const isSubtitle = element.classList.contains("split-subtitle");
        gsap.to(split.words, {
          yPercent: 0,
          opacity: 1,
          duration: isSubtitle ? 0.48 : 0.68,
          delay: isSubtitle ? 0.1 : 0,
          stagger: isSubtitle ? 0.022 : 0.034,
          ease: "power3.out",
          overwrite: "auto",
          clearProps: "transform,opacity",
        });
      });
    };

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealCopy(entry.target);
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    els.forEach((el) => io.observe(el));
    const handleMotionPreferenceChange = () => {
      if (motionPreference.matches) revertSplits();
      else createSplits();
    };
    motionPreference.addEventListener("change", handleMotionPreferenceChange);

    return () => {
      io.disconnect();
      motionPreference.removeEventListener("change", handleMotionPreferenceChange);
      revertSplits();
    };
  }, []);
}

function HeadlineWords({ text }) {
  return text.split(" ").map((word, i) => (
    <Fragment key={i}>{i > 0 && " "}<span className="kinetic-word">{word}</span></Fragment>
  ));
}

function HeroMedia({ ready }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!ready) return;
    const video = ref.current;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let frame;
    function reveal() {
      if (!video.paused) video.classList.add("has-frame");
    }
    function sync() {
      if (motion.matches) {
        video.pause();
        return;
      }
      video.muted = true;
      video.play().then(() => {
        if (video.paused) return;
        if (video.requestVideoFrameCallback) frame = video.requestVideoFrameCallback(reveal);
        else reveal();
      }).catch(() => {}); // The still remains visible if autoplay is blocked.
    }
    sync();
    motion.addEventListener("change", sync);
    return () => {
      motion.removeEventListener("change", sync);
      if (frame != null) video.cancelVideoFrameCallback(frame);
      video.pause();
    };
  }, [ready]);

  return <div className="hero-panel" aria-hidden="true">
    <div className="hero-media">
      <picture>
        <source media="(max-width: 760px)" srcSet="/hero-mobile.webp" />
        <img src="/hero-poster.webp" fetchPriority="high" alt="" />
      </picture>
      <video ref={ref} muted loop playsInline preload="auto" tabIndex={-1}>
        <source media="(max-width: 760px)" src="/hero-mobile.mp4" type="video/mp4" />
        <source src="/hero-loop.mp4" type="video/mp4" />
      </video>
    </div>
  </div>;
}

function Hero() {
  const [ready, setReady] = useState(false);
  return (
    <>
    <section className="hero reference-section" aria-labelledby="hero-title">
      <div className="frame hero-frame">
        <div className="hero-copy-frame">
          <div className="hero-copy">
            <h1 id="hero-title">
              <HeadlineWords text="Resella. Meno tempo a preparare," />{" "}<em><HeadlineWords text="più tempo per vendere." /></em>
            </h1>
            <div className="hero-actions">
              <a className="action hero-cta" href={appEntryUrl}>
                Genera subito
              </a>
              <a className="text-link" href="#risultati">
                Guarda i risultati
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
    <HeroOpening setReady={setReady} />
    <HeroMedia ready={ready} />
    </>
  );
}

const prepFriction = [
  ["camera", "Scattare foto"],
  ["image", "Trovare lo sfondo giusto"],
  ["sliders", "Sistemare le immagini"],
  ["document", "Scrivere la descrizione"],
];

function ProcessIcon({ name }) {
  const common = { fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round", strokeLinejoin: "round" };
  const paths = {
    camera: <><path d="M4 8.5h3l1.6-2.3h6.8L17 8.5h3a1.5 1.5 0 0 1 1.5 1.5v8.2a1.5 1.5 0 0 1-1.5 1.5H4a1.5 1.5 0 0 1-1.5-1.5V10A1.5 1.5 0 0 1 4 8.5Z"/><circle cx="12" cy="13.8" r="3.2"/></>,
    image: <><rect x="3" y="3.5" width="18" height="17" rx="1.7"/><circle cx="8.3" cy="8.4" r="1.2"/><path d="m4 18 5.7-5.6 3.6 3.2 2.4-2.1 4.2 4.1"/></>,
    sliders: <><path d="M4 6h16M4 12h16M4 18h16"/><circle cx="9" cy="6" r="2" fill="#272832"/><circle cx="15" cy="12" r="2" fill="#272832"/><circle cx="8" cy="18" r="2" fill="#272832"/></>,
    document: <><path d="M6 2.8h8l5 5v13.4H6a2 2 0 0 1-2-2V4.8a2 2 0 0 1 2-2Z"/><path d="M14 3v5h5M8 13h8M8 17h8"/></>,
  };

  return <svg className="problem-step-icon" viewBox="0 0 24 24" aria-hidden="true" {...common}>{paths[name]}</svg>;
}

function CheckMark() {
  return <span className="problem-check" aria-hidden="true"><svg viewBox="0 0 20 20" fill="none"><path d="m4.5 10.2 3.4 3.4 7.6-7.3" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/></svg></span>;
}

// Leave the network and decoder free for the hero until the next clip is near.
function useSectionVideo() {
  const ref = useRef(null);
  useEffect(() => {
    const video = ref.current;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let near = false;
    function sync() {
      if (!near || motion.matches) {
        video.pause();
        return;
      }
      video.muted = true;
      video.play().catch(() => {});
    }
    const observer = new IntersectionObserver(([entry]) => {
      near = entry.isIntersecting;
      if (near && !video.hasAttribute("src")) {
        video.preload = "auto";
        video.src = video.dataset.src;
      }
      sync();
    }, { rootMargin: "200px 0px" });
    observer.observe(video);
    motion.addEventListener("change", sync);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", sync);
      video.pause();
    };
  }, []);
  return ref;
}

function ProblemSection() {
  const videoRef = useSectionVideo();

  return (
    <section className="problem-section reference-section" id="come-funziona" aria-labelledby="problem-title">
      <div className="problem-frame">
        <header className="problem-heading reveal">
          <span className="problem-kicker">Il problema</span>
          <h2 id="problem-title" className="split-title">
            <span className="problem-title-main">Vendere è il tuo lavoro.</span>
          {" "}
            <span className="problem-title-sub">Preparare gli annunci non dovrebbe esserlo.</span>
          </h2>
          <p className="split-subtitle">Fotografare ogni capo, trovare lo sfondo giusto, sistemare le immagini e scrivere descrizioni. Tutto questo richiede tempo. Tempo che potresti dedicare a far crescere il tuo business.</p>
        </header>

        <div className="problem-cards">
          <article className="problem-card problem-card--friction reveal">
            <video ref={videoRef} className="problem-card-video" data-src="/problem-listing-loop.mp4" muted loop playsInline preload="none" aria-hidden="true" />
            <div className="problem-card-shade" aria-hidden="true" />
            <div className="problem-card-copy">
              <span className="problem-card-tag problem-card-tag--outline">Senza Resella</span>
              <h3>Ogni prodotto è una nuova perdita di tempo.</h3>
              <ul className="problem-steps problem-steps--friction">
                {prepFriction.map(([icon, label]) => <li key={label}><ProcessIcon name={icon}/><span>{label}</span></li>)}
              </ul>
            </div>
          </article>

          <article className="problem-card problem-card--solution reveal">
            <img className="problem-card-visual" src={problemProductVisual} alt="Anteprima Resella: un capo trasformato in immagini curate e descrizione pronta" loading="lazy" />
            <div className="problem-card-wash" aria-hidden="true" />
            <div className="problem-card-copy">
              <span className="problem-card-tag">Con Resella</span>
              <h3>Un capo, pochi passaggi, un annuncio pronto.</h3>
              <p className="problem-card-description">Immagini curate e una descrizione pronta da copiare. Scarica tutto e pubblica dove preferisci.</p>
              <ul className="problem-steps problem-steps--solution">
                <li><CheckMark/><span>Carica la foto del tuo capo</span></li>
                <li><CheckMark/><span>Scarica le immagini curate</span></li>
                <li><CheckMark/><span>Copia la descrizione pronta</span></li>
              </ul>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}

function Gallery() {
  const [pinnedOriginal, setPinnedOriginal] = useState(null);

  return (
    <section className="gallery reference-section" id="risultati" aria-labelledby="gallery-title">
      <div className="frame gallery-frame">
        <header className="gallery-heading reveal">
          <span className="gallery-kicker">Risultati</span>
          <h2 id="gallery-title" className="split-title">Una griglia di risultati <strong>che parla da sola.</strong></h2>
          <p className="split-subtitle">Dalle foto scattate in casa a immagini pronte per vendere, in un colpo d’occhio.</p>
        </header>
        <div className="gallery-grid">
          {galleryResults.map((result, index) => (
            <figure className="gallery-card reveal" key={result.id} style={{ transitionDelay: `${(index % 5) * 42}ms` }}>
              <button
                className={`gallery-photo-toggle${pinnedOriginal === result.id ? " is-original" : ""}`}
                type="button"
                aria-pressed={pinnedOriginal === result.id}
                aria-label={`${pinnedOriginal === result.id ? "Mostra il risultato Resella" : "Mostra la foto originale"}: ${result.alt}`}
                onClick={() => setPinnedOriginal((current) => current === result.id ? null : result.id)}
              >
                <img className="gallery-photo gallery-photo--result" src={result.src} alt="" loading="lazy" />
                <img className="gallery-photo gallery-photo--original" src={result.original} alt="" loading="lazy" />
              </button>
            </figure>
          ))}
        </div>
        <div className="gallery-actions reveal">
          <a className="action gallery-cta" href={appEntryUrl}>Crea le tue immagini<Arrow /></a>
        </div>
      </div>
    </section>
  );
}

const foldFeatures = {
  left: [
    { icon: "symmetry", title: "Simmetria", description: "Allineamento perfetto del capo e delle maniche per un risultato armonioso." },
    { icon: "folds", title: "Pieghe naturali", description: "Pieghe pulite e realistiche che valorizzano la forma del capo." },
    { icon: "balance", title: "Equilibrio visivo", description: "Inquadratura e proporzioni studiate per un flat lay più armonioso." },
  ],
  right: [
    { icon: "chart", title: "Look più vendibile", description: "Un aspetto curato che cattura l’attenzione e valorizza il capo." },
    { icon: "image", title: "Composizione pulita", description: "Un flat lay ordinato, chiaro e professionale, in stile Depop." },
    { icon: "phone", title: "Pronto per Depop", description: "Immagini ottimizzate per la visualizzazione sulla piattaforma." },
  ],
};

function FoldIcon({ name }) {
  const common = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" };
  const paths = {
    symmetry: <><path d="M16 5v22M8 9 4 13l4 4M24 9l4 4-4 4M11 8l-3 5 3 5M21 8l3 5-3 5"/><path d="M5 23h7M20 23h7"/></>,
    folds: <><path d="M3 9c3-4 6 4 9 0s6 4 9 0 6 4 8 0M3 16c3-4 6 4 9 0s6 4 9 0 6 4 8 0M3 23c3-4 6 4 9 0s6 4 9 0 6 4 8 0"/></>,
    balance: <><rect x="7" y="7" width="18" height="18" rx="2"/><path d="M12 3H6a3 3 0 0 0-3 3v6M20 29h6a3 3 0 0 0 3-3v-6M3 20v6a3 3 0 0 0 3 3h6M29 12V6a3 3 0 0 0-3-3h-6"/></>,
    chart: <><path d="M4 27V17h6v10M14 27V11h6v16M24 27V5h6v22M4 12l8-6 6 2 9-6"/><path d="M23 2h4v4"/></>,
    image: <><rect x="3" y="4" width="26" height="24" rx="3"/><circle cx="11" cy="12" r="2"/><path d="m5 24 8-8 5 5 4-4 7 7"/></>,
    phone: <><rect x="9" y="2.5" width="14" height="27" rx="3"/><path d="M14 6h4M14 25.5h4"/></>,
  };

  return <svg className="fold-feature-icon" viewBox="0 0 32 32" aria-hidden="true" {...common}>{paths[name]}</svg>;
}

function FoldFeature({ feature }) {
  return (
    <li className="fold-feature reveal">
      <span className="fold-feature-mark" aria-hidden="true"><FoldIcon name={feature.icon} /></span>
      <span className="fold-feature-copy">
        <strong>{feature.title}</strong>
        <span className="fold-feature-description">{feature.description}</span>
      </span>
    </li>
  );
}

function FoldColumn({ title, features, side }) {
  return (
    <div className={`fold-column fold-column--${side}`}>
      <h3>{title}</h3>
      <ul>{features.map((feature) => <FoldFeature key={feature.title} feature={feature} />)}</ul>
    </div>
  );
}

function DepopFoldSection() {
  const videoRef = useSectionVideo();
  return (
    <section className="fold-section reference-section" id="depop-fold" aria-labelledby="fold-title">
      <div className="frame fold-frame">
        <header className="fold-heading reveal">
          <span className="gallery-kicker">Depop Fold</span>
          <h2 id="fold-title" className="split-title">Padroneggia il <strong>Depop Fold.</strong></h2>
          <p className="fold-subheading split-subtitle">Resella capisce equilibrio, pieghe e composizione.</p>
          <p className="fold-description">Analizza i tuoi capi e ti guida nella creazione di flat lay puliti, simmetrici e curati.</p>
        </header>

        <div className="fold-layout">
          <FoldColumn title="Cosa curiamo" features={foldFeatures.left} side="left" />
          <div className="fold-showcase">
            <div className="fold-video-frame reveal">
              <video
                className="fold-video"
                ref={videoRef}
                data-src="/depop-fold-loop.mp4"
                muted
                loop
                playsInline
                preload="none"
                aria-hidden="true"
                tabIndex={-1}
              />
            </div>
            <div className="fold-actions reveal">
              <a className="action fold-video-action" href={appEntryUrl}>Prova il Depop Fold<Arrow /></a>
            </div>
          </div>
          <FoldColumn title="Nel risultato" features={foldFeatures.right} side="right" />
        </div>
      </div>
    </section>
  );
}

function PartnerSection() {
  return (
    <section className="partner-section reference-section" aria-labelledby="partner-title">
      <div className="partner-content reveal">
        <h2 id="partner-title" className="partner-title split-title">
          <strong>Genesis Vintage</strong> è partner ufficiale di Resella.
        </h2>
        <p className="partner-subtitle split-subtitle">
          Un reseller reale che utilizza Resella per preparare i propri annunci in modo più veloce.
        </p>
        <a className="partner-profile" href="https://genesisvintage.it/" target="_blank" rel="noreferrer" aria-label="Visita il sito di Genesis Vintage in una nuova scheda">
          <img src={genesisVintageLogo} alt="" aria-hidden="true" loading="lazy" />
          <span className="partner-name">Genesis Vintage</span>
          <span className="partner-verified" role="img" aria-label="Partner verificato">
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="m5 10.2 3.2 3.2 6.8-6.8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        </a>
      </div>
    </section>
  );
}

function Markets() {
  const logos = [[marketVinted, "Vinted"], [marketDepop, "Depop"], [marketWallapop, "Wallapop"], [marketEbay, "eBay"], [marketEtsy, "Etsy"], [marketVestiaire, "Vestiaire Collective"]];
  return (
    <section className="markets reference-section" id="marketplaces" aria-labelledby="markets-title">
      <div className="markets-content reveal">
        <span className="markets-kicker">I marketplace che usi già</span>
        <h2 id="markets-title" className="split-title">Annunci pronti per i <strong>marketplace</strong> che preferisci.</h2>
        <p className="split-subtitle">Con Resella <strong>scarichi</strong> le immagini, <strong>copi</strong> il testo e <strong>pubblichi manualmente</strong>.</p>
        <div className="market-logos" role="region" aria-label="Marketplace per la pubblicazione manuale" tabIndex={0}>
          <div className="market-track">
            {[false, true].map((duplicate) => (
              <div
                key={duplicate ? "duplicate" : "original"}
                className={`market-group${duplicate ? " market-group--duplicate" : ""}`}
                role={duplicate ? undefined : "list"}
                aria-hidden={duplicate || undefined}
              >
                {logos.map(([src, name]) => (
                  <div key={name} className="market-card" role={duplicate ? undefined : "listitem"}>
                    <img className={name === "Wallapop" ? "market-logo--wallapop" : undefined} src={src} alt={duplicate ? "" : name} loading="lazy" />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function SeoLandingPage({ type }) {
  const isVinted = type === "vinted";
  return (
    <>
      <a className="skip-link" href="#contenuto">Vai al contenuto</a>
      <Header />
      <main id="contenuto" className="seo-landing-main">
        <article className="seo-landing-box frame">
          <h1>{isVinted ? "Foto, testo e prezzo per il tuo annuncio Vinted." : "Foto flat lay curate per i tuoi annunci Depop."}</h1>
          {isVinted ? (
            <>
              <p>Hai una felpa da vendere su Vinted? Inizia con una foto del capo intero e aggiungi immagini di etichetta, tessuto e segni d’uso. Segui la <a href="/come-fare-foto-per-vinted/">guida agli scatti con il telefono</a> per preparare la sequenza.</p>
              <p>Con Resella puoi scegliere una <a href="/foto-vestiti-indossati-ai/">foto indossata</a> per mostrare il volume della felpa oppure una <a href="/foto-vestiti-stesi-ai/">vista dall’alto</a> per mettere in evidenza la stampa. Scopri come usare il <a href="/foto-vinted-ai/">contrassegno per le foto AI su Vinted</a> e controlla le <a href="https://www.vinted.it/catalog-rules">regole del catalogo</a> prima di pubblicare.</p>
              <p>Con il <a href="/generatore-descrizioni-vinted/">generatore di Resella</a> ottieni titolo, descrizione e hashtag. Per decidere il prezzo, confronta le tre fasce dello <a href="/scanner-prezzi/">Scanner prezzi</a>. Quando hai scelto le foto e il prezzo, copia i testi della scheda e completa l’annuncio su Vinted.</p>
            </>
          ) : (
            <>
              <p><a href="/novita/depop-fold/">Depop Fold</a> è la modalità di Resella pensata per preparare immagini flat lay dei tuoi capi. Parti da una foto e ottieni una proposta di composizione più ordinata, con attenzione alla disposizione, alla simmetria e alle pieghe.</p>
              <p>Parti dalla <a href="/foto-vestiti-stesi-ai/">foto di un capo steso</a> o appeso. Per una felpa con una stampa grande, lascia il petto libero e porta i polsini verso il fondo. Resella prepara anche una descrizione da copiare, così hai immagini e testo nello stesso flusso.</p>
              <p>Controlla sempre che il risultato rappresenti fedelmente il prodotto. Poi scarichi le immagini, copi la descrizione e pubblichi manualmente il tuo annuncio su Depop: Resella non effettua la pubblicazione direttamente sulla piattaforma.</p>
            </>
          )}
        </article>
      </main>
      <Footer />
    </>
  );
}

export default function App() {
  useSmoothScroll();
  useScrollReveal();
  const currentPath = window.location.pathname.replace(/\/+$/, "");
  if (currentPath === "/foto-prodotti-vinted") return <SeoLandingPage type="vinted" />;

function AboutResellaPage() {
  return <>
    <a className="skip-link" href="#contenuto">Vai al contenuto</a>
    <Header />
    <main id="contenuto" className="about-resella-main">
      <article className="about-resella frame">
        <span className="about-resella-kicker">Conosci Resella</span>
        <h1>Cos'è Resella</h1>
        <p className="about-resella-lead">Resella è uno strumento basato sull'intelligenza artificiale che aiuta chi vende online a preparare foto prodotto curate e descrizioni per i propri annunci, partendo da una semplice fotografia.</p>
        <section><h2>A cosa serve</h2><p>Preparare un annuncio richiede tempo: fotografare il capo, sistemare le immagini e scrivere il testo. Resella riunisce questi passaggi in un unico flusso, per aiutarti a presentare meglio i prodotti e dedicare meno tempo alla preparazione degli annunci.</p></section>
        <section><h2>Come funziona</h2><ol>
          <li><strong>Carica una foto.</strong> Parti da uno scatto del capo che vuoi vendere.</li>
          <li><strong>Prepara le immagini.</strong> Scegli lo stile disponibile, ad esempio una presentazione indossata o un'immagine flat lay.</li>
          <li><strong>Ottieni la descrizione.</strong> Resella genera un testo da controllare e personalizzare prima di usarlo.</li>
          <li><strong>Scarica e pubblica.</strong> Scarica le immagini, copia la descrizione e crea manualmente il tuo annuncio sulla piattaforma che preferisci.</li>
        </ol></section>
        <section><h2>Per chi è pensato</h2><p>Resella è pensato per venditori indipendenti, reseller, negozi e attività e-commerce che vogliono rendere più semplice la preparazione delle schede prodotto, senza dover allestire ogni volta un set fotografico.</p></section>
        <section><h2>Gli strumenti di Resella</h2><p>Con <a href="/reality-plus/">Reality+</a> crei foto indossate con luce naturale. Puoi <a href="/modifica-foto-ai/">correggere una zona della foto</a> e usare lo <a href="/scanner-prezzi/">Scanner prezzi</a> per confrontare articoli simili. Il <a href="/generatore-descrizioni-vinted/">generatore di descrizioni</a> prepara i testi da copiare nell’annuncio.</p></section>
        <section><h2>Con quali piattaforme puoi usarlo</h2><p>Puoi utilizzare i materiali preparati con Resella per i tuoi annunci su marketplace e canali di vendita online, tra cui <a href="/foto-prodotti-vinted/">Vinted</a> e <a href="/foto-prodotti-depop/">Depop</a>. Resella non è un servizio di pubblicazione automatica: sei tu a verificare i contenuti e a pubblicare l'annuncio.</p></section>
        <section><h2>Il controllo resta tuo</h2><p>L'intelligenza artificiale offre una base di lavoro, non sostituisce la verifica del venditore. Prima di pubblicare, controlla che immagini, dettagli e descrizione rappresentino fedelmente il prodotto, comprese condizioni, difetti e caratteristiche.</p></section>
        <div className="about-resella-cta"><a className="action" href={appEntryUrl}>Prova Resella</a></div>
      </article>
    </main>
    <Footer />
  </>;
}

  if (currentPath === "/foto-prodotti-depop") return <SeoLandingPage type="depop" />;
  if (currentPath === "/cos-e-resella") return <AboutResellaPage />;
  return <>
    <a className="skip-link" href="#contenuto">Vai al contenuto</a>
    <Header />
    <main id="contenuto">
      <Hero />
      <ProblemSection />
      <Markets />
      <Gallery />
      <PartnerSection />
      <DepopFoldSection />
    </main>
    <Footer />
  </>;
}
