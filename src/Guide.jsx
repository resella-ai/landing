import { useRef, useState } from "react";
import { Header, Footer, Arrow, appEntryUrl } from "./SiteLayout.jsx";
import { galleryResults } from "./gallery.js";
import { guides } from "./guides.js";

function Comparison({ photo, caption, guideItem }) {
  const dialog = useRef(null);
  const [before, after] = photo.labels || ["Prima", "Dopo · Resella AI"];
  const pictures = (
    <span className="pair">
      <span>
        <img src={photo.original} alt={guideItem} width="352" height="625" />
        <span>{before}</span>
      </span>
      <span>
        <img src={photo.src} alt={photo.alt + ", immagine AI di Resella"} width="768" height="1024" fetchPriority="high" />
        <span>{after}</span>
      </span>
      <i><Arrow /></i>
    </span>
  );
  return <figure className="comparison">
    <button className="expand" type="button" aria-label={"Ingrandisci il confronto tra " + before + " e " + after} onClick={() => dialog.current.showModal()}>
      {pictures}
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <path d="M4 10V4h6m4 0h6v6M4 14v6h6m4 0h6v-6"/>
      </svg>
    </button>
    <figcaption>{caption}</figcaption>
    <dialog aria-label="Confronto a piena pagina" ref={dialog} onClick={e => {
      if (e.target === dialog.current) dialog.current.close();
    }}>
      <button type="button" onClick={() => dialog.current.close()}>Chiudi ×</button>
      <div className="zoom-photos">
        <img loading="lazy" src={photo.original} alt={guideItem} width="352" height="625" />
        <img loading="lazy" src={photo.src} alt={photo.alt + " con Resella"} width="768" height="1024" />
      </div>
    </dialog>
  </figure>;
}

const shots = [
  "Il capo intero, visto da davanti",
  "Il retro, comprese tasche e cuciture",
  "L’etichetta con taglia e composizione",
  "Il tessuto e un dettaglio distintivo",
  "Le misure principali con il metro in vista",
  "I punti più usati ed eventuali difetti",
];

function Checklist() {
  const [checked, setChecked] = useState([]);
  return <div className="tool checklist">
    <div>
      <h2>Sei scatti per il tuo annuncio</h2>
      <p>Spunta le foto mentre le fai. Quando passi al capo successivo, ricomincia da zero.</p>
      <p role="status">{checked.length === shots.length ? "Hai tutti gli scatti!" : checked.length + " di 6 foto pronte"}</p>
      <button className="text-button" type="button" onClick={() => setChecked([])}>Azzera la lista</button>
    </div>
    <div>{shots.map(shot =>
      <label key={shot}><input type="checkbox" checked={checked.includes(shot)}
        onChange={e => setChecked(e.target.checked ? [...checked, shot] : checked.filter(s => s !== shot))} />{shot}</label>
    )}</div>
  </div>;
}

function ListingPreview({ photo, guide }) {
  return <figure className="comparison">
    <div className="product-example">
      <div className="listing-row">
        <img src={photo.original} alt={guide.itemName} width="352" height="625" />
        <Arrow />
        <img src={photo.src} alt={photo.alt} width="768" height="1024" fetchPriority="high" />
        <div>
          <span className="example-label">Titolo annuncio</span>
          <strong lang="en">Black Crewneck Sweatshirt With Gold Sleeve Details</strong>
        </div>
      </div>
      <span className="example-label">Descrizione annuncio</span>
      <p>Felpa nera girocollo con motivi dorati che risalgono dai polsini lungo entrambe le maniche. Il davanti a tinta unita mette in risalto il disegno anche con un semplice paio di jeans.</p>
      <p className="example-tags">#felpa #girocollo #blackcrewneck #sweatshirt #streetwear</p>
    </div>
    <figcaption>{guide.caption}</figcaption>
  </figure>;
}

function ProductVisual({ guide }) {
  const photo = guide.media || galleryResults.find(photo => photo.id === guide.item);
  if (guide.feature === "copy") return <ListingPreview guide={guide} photo={photo} />;
  if (guide.feature === "scanner") return <figure className="comparison">
    <div className="product-example price-example">
      <img src={photo.src} alt={guide.itemName} width="768" height="1024" fetchPriority="high" />
      <div>
        <span className="example-label">Esempio di stima</span>
        <strong>Giacca Kappa</strong>
        <dl>
          <div><dt>Vendita veloce</dt><dd>24 €</dd></div>
          <div><dt>Prezzo giusto</dt><dd>32 €</dd></div>
          <div><dt>Vendita lenta</dt><dd>40 €</dd></div>
        </dl>
      </div>
    </div>
    <figcaption>{guide.caption}</figcaption>
  </figure>;
  return <Comparison guideItem={guide.itemName} photo={photo} caption={guide.caption} />;
}

function Feature({ name }) {
  switch (name) {
    case "reality": return <aside className="tool reality-film">
      <div><h2>Vedi Reality+ in azione</h2>
      <p>Guarda la maglia grigia nella demo di Resella. Quando il modello mette le mani in tasca, il tessuto si raccoglie sui fianchi. La luce laterale fa risaltare la trama delle maniche.</p>
      <p><a href={appEntryUrl}>Prova con il tuo capo</a></p></div>
      <video src="/guide/reality-plus-v1.mp4" poster="/guide/reality-plus-v1.webp" controls playsInline muted preload="none" aria-label="Demo di Reality+ sulla maglia grigia" />
    </aside>;
    case "scanner": return <aside className="tool">
      <h2>Da dove arrivano i prezzi?</h2>
      <div><p>Resella cerca annunci e articoli venduti su Vinted, eBay, Depop, Vestiaire Collective, Wallapop, Subito e Grailed. Per il vintage considera anche Etsy.</p>
      <p>Se i venduti sono pochi, lo scanner può usare anche annunci attivi. Sotto le tre fasce trovi il livello di affidabilità e, quando disponibili, i confronti con piattaforma e prezzo.</p>
      <p>Scelto il prezzo, passa al <a href="/generatore-descrizioni-vinted/">generatore di annunci di Resella</a> per preparare titolo e descrizione.</p></div>
    </aside>;
    case "editor": return <section className="editing-steps">
      <h2>Dentro l’editor di Resella</h2>
      <div>{[
        [1, 582, "Apri la foto del capo"],
        [3, 728, "Resella aggiorna la zona selezionata"],
        [5, 452, "Scegli la versione da usare"],
      ].map(([step, height, label]) => <figure key={step}>
        <img src={"/guide/photo-edit-" + step + ".webp"} alt={label} width="600" height={height} loading="lazy" />
        <figcaption>{label}</figcaption>
      </figure>)}</div>
    </section>;
    case "list": return <Checklist />;
    case "copy": return <aside className="tool title-examples">
      <div><h2>Una felpa, due stili di titolo</h2>
      <p>In Resella scegli come presentare i tuoi capi. Ecco i due esempi che trovi in Personalizzazione per una felpa Nike da uomo in taglia M.</p></div>
      <div>
        <span className="example-label">Classico</span>
        <p>Nike Felpa Hoodie Vintage Y2K Uomo (M)</p>
        <span className="example-label">Internazionale</span>
        <p lang="en">Nike Grey Hoodie Men’s Size M</p>
      </div>
    </aside>;
    case "rules": return <aside className="tool">
      <h2>Il consiglio di Resella</h2>
      <div><p>Abbina alla vista AI una foto del capo intero, una dell’etichetta e un primo piano dei punti più usati. Chi compra può vedere subito sia lo stile sia lo stato della giacca.</p>
      <p>Per i dettagli e i segni d’uso scegli sempre i tuoi scatti originali, senza ritocchi. Consulta le <a href="https://www.vinted.it/catalog-rules">regole del catalogo Vinted</a> sui requisiti delle foto.</p></div>
    </aside>;
    case "measure": return <aside className="tool">
      <h2>Il look in foto, la taglia in centimetri</h2>
      <div><p>Per completare la vista indossata, stendi il pile senza tirarlo. Misura da ascella ad ascella e dalla cucitura della spalla al fondo.</p>
      <p>Se il modello ha la spalla scesa, aggiungi la distanza dal centro della nuca al polsino. Così chi compra può confrontarla con la sua felpa preferita.</p></div>
    </aside>;
    case "lay": return <aside className="tool">
      <h2>Lo stile del tuo guardaroba</h2>
      <div><p>Su Resella carica una foto per capo e scegli la vista stesa. Ripeti la stessa disposizione per le felpe di una collezione, lasciando uno spazio simile intorno a ciascuna.</p>
      <p>Per mettere in risalto il volume di una felpa pesante, prova la piega morbida di <a href="/novita/depop-fold/">Depop Fold</a>.</p></div>
    </aside>;
    case "fold": return <aside className="tool fold">
      <div><h2>Guarda la piega in movimento</h2>
      <p>Nel video vedi la stessa tecnica su una giacca blu. Segui il profilo delle maniche dalla spalla fino ai polsini. Per ottenere questo stile, carica la foto in Resella e scegli Depop Fold tra le opzioni per i capi stesi.</p></div>
      <video src="/depop-fold-loop.mp4" controls muted playsInline preload="metadata" aria-label="Dimostrazione visiva di Depop Fold" />
    </aside>;
    case "table": return <div className="compare-tools">
      <table>
        <caption>Gli strumenti a confronto</caption>
        <thead><tr><th scope="col">Obiettivo</th><th scope="col">Resella</th><th scope="col">Photoroom</th></tr></thead>
        <tbody>
          <tr><th scope="row">Mostrare il capo indossato</th><td>Vista indossata da una foto del capo</td><td>Modello virtuale e prova virtuale</td></tr>
          <tr><th scope="row">Curare la composizione</th><td>Flat lay e stile Depop Fold</td><td>Rimozione sfondo e scene prodotto AI</td></tr>
          <tr><th scope="row">Preparare la vendita</th><td>Foto e descrizione del capo da copiare</td><td>Foto, video prodotto e modifiche in serie</td></tr>
        </tbody>
      </table>
      <p>Confronto a cura di Resella, dicembre 2026. L’esempio fotografico è di Resella. <a href="https://www.photoroom.com/it/tools">Consulta gli strumenti di Photoroom</a>.</p>
    </div>;
  }
}

export default function Guide() {
  const slug = window.location.pathname.replace(/^\/|\/(?:index\.html)?$/g, "");
  const guide = guides[slug];
  if (!guide) return <main><a href="/">Torna a Resella</a></main>;
  const hasTool = ["list", "table"].includes(guide.feature);

  const link = hasTool ? "#strumento" : "#passaggi";
  const more = guide.feature === "rules" ? "AI su Vinted" : guide.feature === "table" ? "Confronta" : "Come funziona";
  return <>
    <a className="skip-link" href="#contenuto">Vai al contenuto</a>
    <Header />
    <main id="contenuto" className="guide">
      <article>
        <div className={"guide-hero wrap guide-cover-" + guide.feature}>
          <div className="pitch">
            <nav aria-label="Percorso"><a href="/">Resella</a> <span aria-hidden="true">/</span> {guide.category}</nav>
            <h1>{guide.headline[0]} <strong>{guide.headline[1]}</strong></h1>
            <p>{guide.lead}</p>
            <div className="pitch-actions">
              <a className="action" href={appEntryUrl}>{guide.cta}<Arrow /></a>
              <a className="secondary" href={link}>{guide.feature === "list" ? "Lista degli scatti" : more}</a>
            </div>
            <small><b>Oltre 1.000 reseller</b> hanno già usato Resella</small>
          </div>
          <ProductVisual guide={guide} />
        </div>
        <div className="guide-body">
          <div className="wrap">
            {hasTool && <section id="strumento"><Feature name={guide.feature} /></section>}
            <section id="passaggi" className="steps">
              <div><h2>{guide.section}</h2><p>{guide.intro}</p></div>
              <ol>{guide.steps.map(([title, text]) => <li key={title}><h3>{title}</h3><p>{text}</p></li>)}</ol>
            </section>
            {!hasTool && <Feature name={guide.feature} />}
            <section className="faq">
              <h2>Domande frequenti</h2>
              <div>{guide.faq.map(([q,a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
            </section>
          </div>
        </div>
      </article>
      <section className="end wrap">
        <h2>{guide.feature === "scanner" ? "Dalla stima all’annuncio con Resella." : "Una foto. Un annuncio completo."}</h2>
        <p>Il primo capo è gratuito. Nessuna carta richiesta.</p>
        <a className="action" href={appEntryUrl}>Prova Resella gratis<Arrow /></a>
      </section>
      <nav className="next wrap" aria-label="Altre guide">
        {guide.related.map(key => <a href={"/" + key + "/"} key={key}>{guides[key].headline.join(" ")}<Arrow /></a>)}
      </nav>
    </main>
    <Footer />
  </>;
}
