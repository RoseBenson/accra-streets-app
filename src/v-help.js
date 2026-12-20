// Help and onboarding: the welcome slides, How to play, the Help hub, the guide for grown-ups and teachers, Install help, Share (with the web
// address and a printable QR poster). Plain words for children; the guide for grown-ups is a little fuller.
import { h, art, put, icon } from "./ui.js";
import { ctx } from "./ctx.js";
import { INTRO, HOWTO } from "./copy.js";
import { introArt } from "./art2.js";
import { heading, backLink } from "./v-common.js";
import { startTour } from "./v-tour.js";
import { offlineStatus } from "./offline.js";
import { ADDRESS, qrSvg } from "./share.js";
import { PLACES } from "./content/places.js";
import { SKILLS } from "./skills.js";

/** The welcome slides. `onDone` is called when the child finishes or skips. */
export function introPlayer(onDone) {
  let i = 0; const root = h("section", { class: "intro card", "aria-label": "Welcome to Accra Streets" });
  const draw = (focus) => {
    const s = INTRO[i]; const last = i === INTRO.length - 1;
    put(root, h("div", { class: "intro-art-wrap" }, art(introArt(s.art))), h("p", { class: "eyebrow" }, `${i + 1} of ${INTRO.length}`), h("h2", { id: "intro-h", tabindex: "-1" }, s.title), h("p", { class: "lede" }, s.body),
      h("ol", { class: "dots", "aria-label": "Welcome slides" }, INTRO.map((_, k) => h("li", { class: k < i ? "d" : k === i ? "c" : "", "aria-current": k === i ? "step" : false }, h("span", { class: "sr" }, `Slide ${k + 1}${k === i ? ", now" : ""}`), h("span", { "aria-hidden": "true" }, String(k + 1))))),
      h("div", { class: "row" }, i > 0 ? h("button", { class: "btn ghost", type: "button", onclick: () => { i--; draw(true); } }, icon("left"), " Back") : null, h("button", { class: "btn", type: "button", onclick: () => { if (last) onDone(); else { i++; draw(true); } } }, last ? "Let’s start" : "Next", " ", last ? null : icon("right")), !last ? h("button", { class: "btn ghost small", type: "button", onclick: onDone }, "Skip") : null));
    if (focus) { document.getElementById("intro-h")?.focus(); ctx.say(`${s.title} ${s.body}`); }
  };
  draw(false); return root;
}
const markIntroSeen = () => ctx.commit({ ...ctx.data, help: { ...ctx.data.help, intro: true } });
export function viewIntro() {
  return h("div", { class: "view" }, heading("What is Accra Streets?"), introPlayer(() => { markIntroSeen(); ctx.say("Welcome slides finished."); ctx.go("#/help"); }), h("p", {}, backLink("#/help", "Back to Help")));
}
export function viewHow() {
  return h("div", { class: "view" }, heading("How to play"), h("p", { class: "lede" }, "Seven easy steps. You can read them again any time."),
    h("ol", { class: "howto" }, HOWTO.map((s) => h("li", { class: "card how" }, art(introArt(s.art)), h("div", {}, h("h2", {}, s.title), h("p", {}, s.body))))),
    h("div", { class: "card" }, h("h2", {}, "What do the pictures mean?"), h("ul", { class: "legend" }, h("li", {}, icon("lock"), " A lock: the place is closed for now. Earn stars to open it."), h("li", {}, icon("star"), " A star: you earn stars for good answers."), h("li", {}, icon("coin"), " A coin: cedis you earn. They are just for fun."), h("li", {}, icon("sun"), " A sun: how many days in a row you played."), h("li", {}, icon("ear"), " An ear: the phone can read the question to you."))),
    h("div", { class: "row" }, h("button", { class: "btn", type: "button", onclick: startTour }, "Try the guided first mission"), h("a", { class: "btn ghost", href: "#/" }, "Go to the map")));
}
export function viewHelp() {
  const item = (iconKey, title, text, action) => h("li", { class: "card helpitem" }, h("div", { class: "hi-ic" }, icon(iconKey)), h("div", {}, h("h2", {}, title), h("p", { class: "muted" }, text), action));
  const hp = ctx.data.help;
  return h("div", { class: "view" }, heading("Help"), h("p", { class: "lede" }, "New here? Start with the tour. It takes about two minutes."),
    h("ul", { class: "helplist" },
      item("play", "Your first mission with Maa Efua", "A guided mission. You tap, answer, get a hint, earn a star and open a new place.", h("button", { class: "btn small", type: "button", onclick: startTour }, hp.tour === "done" ? "Play the tour again" : "Start the tour")),
      item("spark", "What is Accra Streets?", "The short welcome slides.", h("a", { class: "btn ghost small", href: "#/intro" }, "See the welcome again")),
      item("list", "How to play", "Seven steps with pictures.", h("a", { class: "btn ghost small", href: "#/how" }, "Open How to play")),
      item("map", "How do I make the map bigger, find my character or walk the town?", "Tap Enlarge to fill the screen, and Close or Escape to come back. On a phone, one finger scrolls the page until you enlarge the map. Tap Find me to see your character. Tap Walk the town to look around at street level: W A S D or the arrow keys on a computer, or the round pad on a touch screen. Walk up to a door and press Enter to go in. Escape goes back to the map. Walking needs the 3D map.", h("a", { class: "btn ghost small", href: "#/dress" }, "Choose my character")),
      item("map", "What will I learn?", "Every place lists the skills you will practise, and about which school years they are for.", h("a", { class: "btn ghost small", href: "#/places" }, "See all the places")),
      item("download", "Put it on this phone", "Install the app, and check it works without internet.", h("a", { class: "btn ghost small", href: "#/install" }, "Install help")),
      item("share", "Share it", "Copy the web address, or print a poster with a QR code.", h("a", { class: "btn ghost small", href: "#/share" }, "Share with a friend")),
      item("people", "Guide for grown-ups and teachers", "Using one phone, a class, printouts and how progress works.", h("a", { class: "btn ghost small", href: "#/guide" }, "Open the guide"))),
    h("div", { class: "card" }, h("h2", {}, "Tips"), h("label", { class: "check" }, h("input", { type: "checkbox", checked: !hp.hintsOff, onchange: (e) => { ctx.commit({ ...ctx.data, help: { ...ctx.data.help, hintsOff: !e.target.checked, hints: e.target.checked ? {} : ctx.data.help.hints } }); ctx.say(e.target.checked ? "Tips are on." : "Tips are off."); } }), " Show gentle tips the first time I see something new")),
    h("p", {}, h("a", { href: "#/about" }, "About"), " · ", h("a", { href: "#/privacy" }, "Privacy"), " · ", h("a", { href: "#/" }, "Back to the map")));
}
export function viewGuide() {
  const places = PLACES.length, skills = SKILLS.length;
  return h("div", { class: "view prose" }, heading("Guide for grown-ups and teachers"),
    h("p", { class: "lede" }, `Accra Streets is a game that teaches numeracy and literacy through ${places} places in Accra and ${skills} skills. This guide says how to use it with one phone, with a class, with paper, and with little or no electricity or data.`),
    h("h2", {}, "On one shared phone"), h("ul", {}, h("li", {}, "Each child chooses a made-up nickname and a picture. Please ask them not to use real names. Up to 12 children can share one phone."), h("li", {}, "To switch, tap the player button at the top and then tap a picture. Progress is kept for each child."), h("li", {}, "Ten minutes a day is plenty. A mission takes about three minutes.")),
    h("h2", {}, "In a class"), h("ul", {}, h("li", {}, "With one phone, take turns, or have pairs answer together. A phone on a projector or a big screen works well for a whole-class mission."), h("li", {}, "In Grown-up area, then Print, make worksheets and cut-out mission cards for any skill and level. Every answer key is checked by the game's own rules."), h("li", {}, "Each child can copy a short code from My stickers. Paste the codes into Grown-up area, then Class view, to see a class summary. The summary shows totals and which skills are being practised. It never ranks children.")),
    h("h2", {}, "How progress works"), h("p", {}, "Every skill sits in a box from 1 to 5. A right answer on the first try moves the skill up one box. A miss moves it down one box, but it never drops out and nothing is taken away. Boxes 1 and 2 give Level 1 missions, boxes 3 and 4 give Level 2, and box 5 gives Level 3. The rules are fixed and written by people. There is no AI service."),
    h("p", {}, "New players can take a six-question starting check, so older children begin at a good level. The check can be skipped. “Practise what I find hard” lists the skills a child misses most."),
    h("h2", {}, "Year levels"), h("p", {}, "Year levels (P1 to P6) are approximate. The game is not mapped to Ghana's national curriculum, and a teacher should check each skill against it. It has not been tested with children yet."),
    h("h2", {}, "No electricity, or no data"), h("ul", {}, h("li", {}, "Open the app once with internet. After that it works without internet. The Install page tells you when every file is saved."), h("li", {}, "Light mode turns off moving pictures to save the battery. It switches on by itself on very low-memory phones."), h("li", {}, "Charge the phone when you can. If there is no power at all, print worksheets and mission cards ahead of time and use them on paper or on the board."), h("li", {}, "Back up progress from Grown-up area, then Data and privacy. A backup is a small file that you can keep or send to another phone.")),
    h("h2", {}, "Privacy"), h("p", {}, "Everything stays on the phone. There are no accounts, no tracking and no network requests. Read the ", h("a", { href: "#/privacy" }, "privacy page"), "."),
    h("h2", {}, "Share the app"), h("p", {}, "Print a poster with a QR code from the ", h("a", { href: "#/share" }, "Share page"), " and pin it up."),
    h("p", {}, h("a", { href: "#/help" }, "Help"), " · ", h("a", { href: "#/about" }, "About"), " · ", h("a", { href: "#/" }, "Back to the map")));
}
export function viewInstall() {
  const status = h("p", { class: "bigtotal", role: "status", id: "offline-status" }, "Checking…"); const prompt = h("div", {});
  const check = async () => {
    put(status, "Checking…"); const s = await offlineStatus();
    put(status, !s.supported ? "This browser cannot keep the app for offline use. It still works while you have internet." : s.ready ? `Ready offline: all ${s.total} files are saved on this phone.` : s.total ? `Saving files: ${s.cached} of ${s.total} saved so far. Keep this page open for a moment, then check again.` : "The offline files are not saved yet. Open the app once with internet and wait a moment.");
    ctx.say(status.textContent);
  };
  const paintPrompt = () => put(prompt, window.__installPrompt ? h("button", { class: "btn", type: "button", onclick: async () => { const ev = window.__installPrompt; window.__installPrompt = null; try { await ev.prompt(); } catch { /* the browser said no */ } paintPrompt(); } }, icon("download"), " Add Accra Streets to this phone") : h("p", { class: "muted" }, "Your browser has not offered a one-tap install. Use the steps below."));
  paintPrompt(); addEventListener("beforeinstallprompt", paintPrompt, { once: true }); check();
  return h("div", { class: "view prose" }, heading("Put it on this phone"),
    h("p", { class: "lede" }, "Installing puts an Accra Streets icon on the home screen, like any other app. It opens fast and works without internet."),
    h("div", { class: "card" }, h("h2", {}, "Add to this phone"), prompt, h("h3", {}, "Android, in Chrome"), h("p", {}, "Tap the menu (three dots), then tap “Add to Home screen” or “Install app”."), h("h3", {}, "iPhone, in Safari"), h("p", {}, "Tap the Share button, then tap “Add to Home Screen”.")),
    h("div", { class: "card" }, h("h2", {}, "Does it work without internet?"), status, h("button", { class: "btn ghost small", type: "button", onclick: check }, icon("undo"), " Check again"), h("p", { class: "muted small" }, "Installing is not needed for offline use. Once the files are saved, the app opens in the browser without internet too.")),
    h("p", {}, h("a", { href: "#/help" }, "Help"), " · ", h("a", { href: "#/share" }, "Share it"), " · ", h("a", { href: "#/" }, "Back to the map")));
}
export function viewShare() {
  const status = h("p", { role: "status", class: "tiny" }); const say = (t) => { put(status, t); ctx.say(t); };
  const can = typeof navigator.share === "function";
  return h("div", { class: "view prose" }, heading("Share Accra Streets"), h("p", { class: "lede" }, "Know a child, a parent or a teacher who would like it? Share the web address. It works on any phone with a browser."),
    h("div", { class: "card stack" }, h("label", { for: "addr", class: "label" }, "The web address"), h("input", { id: "addr", type: "text", readonly: true, value: ADDRESS, onfocus: (e) => e.target.select() }),
      h("div", { class: "row" }, h("button", { class: "btn", type: "button", onclick: async () => { try { await navigator.clipboard.writeText(ADDRESS); say("Address copied."); } catch { document.getElementById("addr").select(); say("Select the address and copy it."); } } }, icon("copy"), " Copy the address"),
        can ? h("button", { class: "btn ghost", type: "button", onclick: async () => { try { await navigator.share({ title: "Accra Streets", text: "Learn maths and reading on a map of Accra. Works offline.", url: ADDRESS }); say("Shared."); } catch { say("Sharing was cancelled."); } } }, icon("share"), " Share…") : null), status),
    h("div", { class: "card" }, h("h2", {}, "A poster to pin up"), h("p", {}, "A teacher can print a poster with a QR code. Anyone can scan it with a phone camera to open the app."), h("div", { class: "qrwrap" }, art(qrSvg(ADDRESS, 160))), h("a", { class: "btn", href: "#/poster" }, icon("print"), " Open the poster")),
    h("p", {}, h("a", { href: "#/help" }, "Help"), " · ", h("a", { href: "#/install" }, "Install help"), " · ", h("a", { href: "#/" }, "Back to the map")));
}
export function viewPoster() {
  return h("div", { class: "view poster-view" }, h("div", { class: "noprint" }, backLink("#/share", "Back to Share"), h("p", { class: "muted" }, "Print this page and pin it on a wall. The poster fits one A4 page."), h("button", { class: "btn", type: "button", onclick: () => window.print() }, icon("print"), " Print the poster")),
    h("article", { class: "poster", "aria-label": "Poster" }, h("div", { class: "woven" }), h("h1", { tabindex: "-1" }, "Accra Streets"), h("p", { class: "poster-tag" }, "Learn on the streets you know."), h("p", { class: "poster-lede" }, "A game for children in Primary 1 to 6. Walk around Accra, visit places and do missions that teach maths and reading, with cedis, markets and stories."),
      h("div", { class: "qrwrap big" }, art(qrSvg(ADDRESS, 300))), h("p", { class: "poster-scan" }, "Scan with your phone camera"), h("p", { class: "poster-addr" }, ADDRESS),
      h("ul", { class: "poster-list" }, h("li", {}, "Works without internet after the first visit"), h("li", {}, "No account. Nothing leaves your phone"), h("li", {}, "For children, parents and teachers")), h("div", { class: "woven" })));
}
