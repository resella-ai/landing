import { useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { SplitText } from "gsap/SplitText";
import logo from "./assets/resella-wordmark.png";

const preview = import.meta.env.DEV && !import.meta.env.SSR;
const names = ["Cinematic Reveal", "Liquid Light", "Typography Motion", "Portal Opening", "Fabric Motion"];

const cuts = ["A", "B", "C", "D", "E"];
const cutNames = ["Cinematic Lift", "Camera Pullback", "Magnetic Reveal", "Testo prima", "Typing + Pullback"];

function readMode() {
  if (!preview) return "E";
  const value = new URLSearchParams(location.search).get("intro")?.toUpperCase();
  if (cuts.includes(value)) return value;
  return names[Number(value) - 1] ? Number(value) - 1 : "E";
}

// Fly from the edge of the CTA to the exact center of the initial mask.
// With stacked actions, keep the dot to the right until it clears the link.
function flyDot(tl, actions, panel, y, spark) {
  const button = actions.querySelector(".hero-cta").getBoundingClientRect();
  const link = actions.querySelector(".text-link").getBoundingClientRect();
  const stacked = link.top > button.bottom;
  const x = stacked ? button.right - 20 : button.left + button.width * .74;
  const start = button.bottom - 3;
  const end = panel.top + y;
  const center = panel.left + panel.width / 2;
  tl.set(spark, { x, y: start, visibility: "visible", scale: 0 }, .58)
    .to(spark, { scale: 1, duration: .18, ease: "power2.out" }, .58)
    .to(spark, { y: end, duration: .53, ease: "power2.inOut" }, .67)
    .to(spark, { x: center, duration: stacked ? .31 : .48, ease: "power2.inOut" }, stacked ? .89 : .72)
    .to(spark, { boxShadow: "0 0 0 0 rgba(102,84,241,0)", duration: .22 }, .98)
    .set(spark, { visibility: "hidden" }, 1.2);
}


function Silk() {
  return <svg viewBox="0 0 1200 800" preserveAspectRatio="none" width="100%" height="100%">
    <defs>
      <linearGradient id="silk" x1="0" x2="1" y1="0" y2=".22">
        {["#afa3da","#e2dff7","#fff","#f6f5ff","#cec6ee","#9486c7","#afa3da"].map((color,i)=>
          <stop key={i} offset={i/6} stopColor={color} />)}
      </linearGradient>
    </defs>
    {Array.from({length:10},(_,i)=>
      <path key={i} transform={`translate(${i*225-530} 0)`} fill="url(#silk)"
        d="M0 -50 C540 280 -240 440 180 850 H560 C120 440 920 280 380 -50Z">
        <animate attributeName="d" dur="3.6s" repeatCount="indefinite"
          values="M0 -50 C540 280 -240 440 180 850 H560 C120 440 920 280 380 -50Z;M0 -50 C-200 300 550 560 180 850 H560 C930 560 180 300 380 -50Z;M0 -50 C540 280 -240 440 180 850 H560 C120 440 920 280 380 -50Z"/>
      </path>)}
  </svg>;
}

// A fixed-size duplicate travels to precisely the bounds of the real element.
// Keeping the larger source in the overlay avoids upscaling small text.
function landAt(tl, source, target, at, duration) {
  const a = source.getBoundingClientRect();
  const b = target.getBoundingClientRect();
  gsap.set(target, { opacity: 0 });
  tl.to(source, {
    x: b.left + b.width / 2 - a.left - a.width / 2,
    y: b.top + b.height / 2 - a.top - a.height / 2,
    scale: b.width / a.width, duration, ease: "power3.inOut"
  }, at)
    .set(source, { visibility: "hidden" }, at + duration)
    .set(target, { opacity: 1 }, at + duration);
}

function cinematic(tl, { layer, header, words }) {
  const mark = layer.querySelector(".cinema-mark");
  const curtain = layer.querySelector(".cinema-curtain");
  landAt(tl, mark, header.querySelector(".brand-logo"), .76, 1.04);
  tl.from(mark.firstChild, { scale: .88, yPercent: 8, opacity: .35, duration: .68 }, 0)
    .fromTo(layer.querySelector(".cinema-glint"), { x: 0, xPercent: -100 }, { x: 0, xPercent: 100, duration: .88, ease: "sine.inOut" }, 0)
    .to(curtain, { scaleY: 0, duration: 1.04, ease: "power3.inOut" }, .67)
    .from(header.querySelectorAll("nav, .header-action"), { y: -14, opacity: 0, duration: .6, stagger: .08 }, 1.38)
    .from(words, { yPercent: 45, filter: "blur(7px)", opacity: 0, stagger: .049, duration: .71 }, 1.22);
}

// Reveal the actual video, leaving its scroll transform to Lenis.
function revealVideo(tl, panel, actions, cut) {
  const bounds = panel.getBoundingClientRect();
  const { width, height } = bounds;
  const centerY = cut ? 12 : Math.min(height * .18, 60);
  const style = getComputedStyle(panel);
  const radius = parseFloat(style.borderTopLeftRadius);
  const shadow = style.boxShadow;
  const violet = style.getPropertyValue("--violet").trim();
  // Interpolate dimensions instead of CSS strings. Browsers collapse equal
  // insets into shorthand, which would otherwise desynchronise left and right.
  const shape = { w: 0, h: 0, y: centerY, r: 0 };
  const mask = () => {
    const { w, h, y, r } = shape;
    const top = y - h / 2;
    const side = (width - w) / 2;
    return "inset(" + top + "px " + side + "px " + (height - top - h) + "px round " + r + "px)";
  };
  const draw = () => { panel.style.clipPath = mask(); };
  gsap.set(panel, {
    clipPath: mask(), backgroundImage: "none", backgroundColor: violet, boxShadow: "none"
  });

  const magnetic = preview && cut === "C";
  const camera = cut === "B" || cut === "E";
  const dotAt = cut === "D" || cut === "E" ? .88 : cut ? .65 : .12;
  const lineAt = magnetic ? 1.2 : dotAt + (cut ? .26 : .34);
  const openAt = lineAt + (cut ? .4 : .47);
  const duration = camera ? .7 : .9;
  const end = openAt + duration;
  if (magnetic) {
    flyDot(tl, actions, bounds, centerY, document.querySelector(".intro-spark"));
    tl.set(shape, { w: 12, h: 12, r: 6, onUpdate: draw }, lineAt);
  } else {
    tl.to(shape, { w: 12, h: 12, r: 6, duration: cut ? .23 : .28, onUpdate: draw }, dotAt);
  }

  tl.to(shape, { w: Math.min(cut ? 300 : 232, width * (cut ? .4 : .32)), h: 4, r: 2,
      duration: openAt - lineAt - .01, ease: "power2.inOut", onUpdate: draw }, lineAt)
    .to(shape, { w: width, h: height, y: height / 2, r: radius,
      duration, ease: "power3.inOut", onUpdate: draw }, openAt)
    .from(panel.firstChild, { opacity: 0, duration: .36, ease: "sine.inOut" }, openAt - .01)
    .from(panel.firstChild, { scale: camera ? 1.43 : cut ? 1.16 : 1.075,
      duration: camera ? 1.4 : 1.14, ease: cut ? "power2.inOut" : "power3.out" }, openAt + .08)
    .set(panel, { clipPath: "none" }, end)
    .to(panel, { boxShadow: shadow, duration: .4 }, end);
}

function pullBack(tl, title, panel, layer, introY) {
  // Contain the enlarged type even on narrow viewports.
  const scale = Math.min(1.17, document.documentElement.clientWidth * .95 / title.offsetWidth);
  const mobile = matchMedia("(max-width:760px)").matches;
  const move = { duration: 1.37, ease: "power3.inOut" };
  const at = introY == null ? .86 : 1.04;
  tl.from(title.closest(".hero-copy-frame"), {
      scale: Math.max(1, scale), y: introY ?? (mobile ? 29 : 48), ...move
    }, at);
  if (!mobile || introY == null) tl.from(layer, { scale: 1.32, ...move }, at);
  tl.fromTo(panel, { "--camera-scale": introY == null ? 1.16 : 1.24, "--camera-offset": introY == null ? (mobile ? "43px" : "64px") : "14px" },
      { "--camera-scale": 1, "--camera-offset": "0px", duration: 1.42, ease: "power2.inOut" }, at + .25);
}


// Measure the final line breaks once, then move the whole phrase as a unit.
// Keep the first word centered without reflow as Manrope goes from bold to medium.
function typeHeadline(tl, title) {
  // Keep the prerendered words in place, including after GSAP cleanup.
  const [lead, ...rest] = title.querySelectorAll(".kinetic-word");
  const box = title.getBoundingClientRect();
  const first = lead.getBoundingClientRect();
  const x = box.left + box.width / 2 - first.left - first.width / 2;
  const y = box.top + box.height / 2 - first.top - first.height / 2;

  gsap.set(lead, { width: first.width, textAlign: "center" });
  tl.from(lead, { yPercent: 36, opacity: .35, duration: .38, ease: "power1.out" }, 0)
    .fromTo(title, { x, y }, { x: 0, y: 0, ease: "power1.inOut", duration: .66 }, .51)
    .from(lead, { color: "#5744e8", fontWeight: 700, duration: .5, ease: "sine.inOut" }, .73);

  // Let the eye read "Meno tempo / a preparare," before the second clause.
  let beat = .97;
  const emphasis = title.querySelector("em .kinetic-word");
  for (const word of rest) {
    if (word === emphasis) beat += .30;
    tl.from(word, { opacity: 0, x: 5, duration: .27, ease: "power1.out" }, beat);
    beat += word.textContent.length <= 2 ? .085 : .175;
  }
}

// D opens a gap for the controls after the image is in place. E creates
// that space through the same coordinated camera move as B.
function textFirst(tl, title, layer, panel, actions, header, cut) {
  // The moving headline is translated inside its stationary parent.
  const top = title.parentElement.getBoundingClientRect().top;
  const height = title.getBoundingClientRect().height;
  const gap = panel.getBoundingClientRect().top - top - height;
  const offset = Math.max(0, Math.min(gap - 46, innerHeight * .465 - top - height / 2));
  if (cut === "E") {
    pullBack(tl, title, panel, layer, offset);
  } else {
    tl.from(title.closest(".hero-copy-frame"), { y: offset, duration: .83, ease: "power3.inOut" }, .51)
      .fromTo(panel, { "--camera-offset": Math.min(0, 54 - gap) + "px" },
        { "--camera-offset": "0px", duration: .7, ease: "power3.inOut" }, 2.08);
  }
  const controlsAt = cut === "E" ? 2.28 : 2.47;
  if (cut === "D") tl.from(title, { opacity: .14, filter: "blur(10px)", y: 12, duration: .74 }, 0);
  tl.from(header, { autoAlpha: 0, y: -16, duration: .62 }, controlsAt + .06)
    .from(actions, { autoAlpha: 0, y: 14, duration: .58 }, controlsAt)
    .from(panel.nextElementSibling, { autoAlpha: 0, duration: .45 }, controlsAt);
}

function liquid(tl, { layer, header, title, actions, panel, cut }) {
  revealVideo(tl, panel, actions, cut);
  if (cut === "B") pullBack(tl, title, panel, layer);
  const [violet, blue, blush] = layer.children;
  if (cut === "E" && matchMedia("(max-width: 760px)").matches) {
    // One composited gradient on phones, starting at its prerendered position.
    tl.to(violet, { xPercent: 19, yPercent: -4, duration: 2.92, ease: "sine.inOut" }, 0);
  } else {
    tl.fromTo(violet, { xPercent: -25, yPercent: -5, rotation: -22 },
      { xPercent: 48, yPercent: 4, rotation: 17, duration: 2.92, ease: "sine.inOut" }, 0)
      .fromTo(blue, { xPercent: -18, yPercent: 8 },
        { xPercent: 42, yPercent: -16, duration: 2.64, ease: "sine.inOut" }, 0)
      .fromTo(blush, { xPercent: -20, yPercent: -6, scale: .9 },
        { xPercent: 36, yPercent: 9, scale: 1.24, duration: 2.82, ease: "sine.inOut" }, 0);
  }
  tl.to(layer, { opacity: 0, duration: 1.6, ease: "sine.inOut" }, 1.32)
    .from(title.querySelector("em"), { color: "#4732bc", duration: 1.18, ease: "sine.inOut" }, .52);
  if (cut === "D" || cut === "E") {
    textFirst(tl, title, layer, panel, actions, header, cut);
  } else {
    tl.from(header, { opacity: 0, y: -14, duration: .7 }, .06)
      .from(title, { opacity: 0, y: 20, scale: .96, filter: "blur(9px)", duration: .8 }, cut ? .12 : 0)
      .from(actions, { y: 18, opacity: 0, duration: .64 }, cut ? .3 : 0);
  }
}

function typography(tl, { layer, header, title, words }) {
  const [lead, ...rest] = words;
  const display = layer.firstChild;
  const size = parseFloat(getComputedStyle(title).fontSize);
  const factor = Math.min(innerWidth * .72 / lead.offsetWidth, innerHeight * .42 / size, 6);
  display.style.fontSize = size * factor + "px";
  landAt(tl, display, lead, .45, .96);
  const plain = rest.filter(word => !word.closest("em"));
  const emphasis = rest.filter(word => word.closest("em"));
  const rise = { opacity: 0, yPercent: 52, clipPath: "inset(0 0 100% 0)", duration: .72, stagger: .065 };
  tl.from(display.firstChild, { yPercent: 16, opacity: .45, duration: .48 }, 0)
    .from(display.querySelector("b"), { color: "#6654f1", duration: .6 }, .78)
    .from(plain, rise, 1.39)
    .from(emphasis, { ...rise, yPercent: 72 }, 1.60)
    .from(header, { opacity: 0, y: -18, duration: .7 }, 1.32);
}

function playOpening(index, layer, finish, cut) {
  const panel = document.querySelector(".hero-panel");
  const title = document.querySelector("#hero-title");
  const actions = document.querySelector(".hero-actions");
  const header = document.querySelector(".site-header");
  const tl = gsap.timeline({ defaults: { ease: "power3.out" }, onComplete: finish });
  gsap.set(layer, { visibility: "visible" });

  if (!preview || index === 1) {
    const scene = { layer, header, title, actions, panel, cut };
    if (cut === "E") {
      typeHeadline(tl, title);
      // Overlap the last clause with the dot. The panel opens as the title settles.
      const camera = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.add(camera, 1.1);
      camera.timeScale(1.1);
      liquid(camera, scene);
      tl.timeScale(1.1);
    } else {
      liquid(tl, scene);
    }
    return;
  }
  if (index === 0 || index === 2) {
    const words = SplitText.create(title, { type: "words", tag: "span", aria: "auto" }).words;
    const animate = index === 0 ? cinematic : typography;
    animate(tl, { layer, title, header, words });
    const beat = index === 0 ? 1.57 : 1.81;
    tl.from(actions.children, { y: 16, opacity: 0, duration: .62, stagger: .085 }, beat)
      .from(panel, { yPercent: 16, opacity: 0, duration: .95 }, beat + .04)
      .from(panel.firstChild, { scale: 1.09, duration: 1.13 }, beat + .04);
    return;
  }

  const start = index === 3 ? 1.12 : 1.05;
  if (index === 3) {
    const r = panel.getBoundingClientRect();
    const portal = layer.firstChild;
    const video = panel.querySelector("video");
    if (video.readyState >= 1) portal.firstChild.currentTime = video.currentTime;
    tl.to(portal, { left: r.left, top: r.top, width: r.width, height: r.height,
      borderRadius: getComputedStyle(panel).borderRadius, duration: 1.52, ease: "power3.inOut" }, .36)
      .to(layer, { opacity: 0, duration: .24 }, 1.88);
  } else {
    tl.fromTo(layer.firstChild, { xPercent: -8 }, { xPercent: 0, duration: 1.85, ease: "sine.inOut" }, 0)
      .fromTo(layer, { clipPath: "ellipse(155% 150% at 0% 0%)" },
        { clipPath: "ellipse(0% 0% at 0% 0%)", duration: 1.75, ease: "power2.inOut" }, .26)
      .from(panel, { clipPath: "inset(0 42% 98% 42% round 44px)", duration: 1.04, ease: "power3.inOut" }, start + .08);
  }
  tl.from(title, { y: 34, opacity: 0, filter: "blur(8px)", duration: .88 }, start)
    .from(header, { y: -30, opacity: 0, duration: .75 }, start)
    .from(actions, { y: 24, opacity: 0, duration: .65 }, start + .33);
}

export default function HeroOpening({ setReady }) {
  const [mode, setMode] = useState(readMode);
  const [run, replay] = useState(0);
  const [closed, close] = useState(false);
  const stage = useRef(null);
  const cut = preview ? (cuts.includes(mode) ? mode : null) : "E";
  const index = preview && !cut ? mode : 1;

  useLayoutEffect(() => {
    const layer = stage.current;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const events = new AbortController();
    const { signal } = events;
    let ctx;
    let timer;
    function finish() {
      if (signal.aborted) return;
      events.abort();
      clearTimeout(timer);
      ctx?.revert();
      delete layer.dataset.pending;
      delete layer.dataset.playing;
      layer.style.visibility = "hidden";
      layer.querySelector("svg")?.pauseAnimations();
      layer.querySelector("video")?.pause();
      setReady(true);
    }
    // If hydration took too long, keep the already visible page in place.
    const queued = document.documentElement.hasAttribute("data-intro-pending");
    document.documentElement.removeAttribute("data-intro-pending");
    if ((!preview && !queued) || motion.matches || scrollY > 10 || location.hash) {
      finish();
      return;
    }
    layer.dataset.playing = "";
    const width = innerWidth;
    const options = { signal, passive: true };
    window.addEventListener("scroll", () => { if (scrollY > 2) finish(); }, options);
    window.addEventListener("resize", () => { if (innerWidth !== width) finish(); }, options);
    window.addEventListener("keydown", e => {
      if (e.key === "Escape" || e.key === "Tab") finish();
    }, options);
    motion.addEventListener("change", finish, options);

    function start() {
      if (signal.aborted || ctx) return;
      clearTimeout(timer);
      delete layer.dataset.pending;
      ctx = gsap.context(() => {});
      try {
        ctx.add(() => playOpening(index, layer, finish, cut));
      } catch (error) {
        finish();
        console.error("Could not start hero animation", error);
      }
    }
    if (cut === "E") {
      // If the font cannot be loaded, show the regular page instead of
      // measuring a fallback face and swapping it during the introduction.
      layer.dataset.pending = "";
      layer.style.visibility = "visible";
      const text = document.querySelector("#hero-title").textContent;
      timer = setTimeout(finish, 900);
      document.fonts.load('700 40px "Manrope Local"', text)
        .then(faces => faces.length ? start() : finish(), finish);
    } else if (index === 0 || index === 2) {
      // Hold the first frame while the logo and the headline metrics settle.
      layer.dataset.pending = "";
      layer.style.visibility = "visible";
      const logoImage = layer.querySelector("img");
      const fonts = [500, 600].map(weight => document.fonts.load(weight + " 40px Manrope"));
      timer = setTimeout(start, 320);
      Promise.allSettled([...fonts, logoImage?.decode()]).then(start);
    } else {
      start();
    }
    return finish;
  }, [index, run, cut, setReady]);

  function choose(i) {
    const url = new URL(location.href);
    url.searchParams.set("intro", cuts.includes(i) ? i : i + 1);
    url.hash = "";
    history.replaceState(history.state, "", url);
    window.scrollTo({ top: 0, behavior: "instant" });
    setMode(i);
    replay(n => n + 1);
  }
  return <>
    <div key={run} ref={stage} data-cut={cut} className={"intro-stage intro-" + index} aria-hidden="true">
      {index === 0 && <>
        <div className="cinema-curtain"/>
        <div className="cinema-mark">
          <div>
            <img src={logo} alt="" width="2172" height="724" />
            <div className="cinema-mask" style={{ maskImage: "url(" + logo + ")" }}>
              <div className="cinema-glint"/>
            </div>
          </div>
        </div>
      </>}
      {index === 1 && <><div className="light-violet"/><div className="light-blue"/><div className="light-blush"/></>}
      {index === 2 && <div className="intro-type"><span>Resella<b>.</b></span></div>}
      {index === 3 && <div><video src="/hero-loop.mp4" autoPlay muted loop playsInline/></div>}
      {index === 4 && <Silk/>}
    </div>
    {preview && <div className="intro-picker" role="group" aria-label="Anteprime apertura">
      {!closed && <>
        <select aria-label="Apertura" value={mode} onChange={e => choose(cuts.includes(e.target.value) ? e.target.value : Number(e.target.value))}>
          <optgroup label="Prove Liquid Light">
            {cuts.map((id,i) => <option value={id} key={id}>{id} · {cutNames[i]}</option>)}
            <option value={1}>02 · Originale</option>
          </optgroup>
          <optgroup label="Altre aperture">
            {names.map((name,i) => i !== 1 && <option value={i} key={name}>0{i+1} · {name}</option>)}
          </optgroup>
        </select>
        <button onClick={() => choose(mode)}>↻ Rivedi</button>
      </>}
      <button onClick={() => close(!closed)} aria-label={closed ? "Mostra prove" : "Nascondi prove"}>{closed ? "Aperture" : "×"}</button>
    </div>}
    {preview && cut === "C" && <span className="intro-spark" aria-hidden="true"/>}
  </>;
}
