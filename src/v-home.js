// The child-facing views: welcome, the map (home), the list of places, a place, players, my stickers, friends and look settings.
import { h, art, put, icon, plural, field, val } from "./ui.js";
import { ctx } from "./ctx.js";
import { PLACES, placeById, MAP_NOTE } from "./content/places.js";
import { CHARACTERS, characterById, AVATARS, NICK_WORDS, NICK_THINGS } from "./content/people.js";
import { SKILLS, skillsAt, skillById, yearLabel } from "./skills.js";
import { currentPlayer, addPlayer, switchPlayer, placeOpen, missionBoard, levelFor, skillState, makeCode, markMet, MAX_PLAYERS, cleanNick } from "./core.js";
import { BADGES } from "./badges.js";
import { mapSection } from "./v-map.js";
import { mapPhase } from "./prefs.js";
import { todayIso } from "./dates.js";
import { randomSeed } from "./rng.js";
import { fmt } from "./money.js";
import { STRINGS, WORDS_OF_THE_DAY, stringById } from "./content/language.js";
import { figureSvg, avatarSvg, badgeSvg } from "./art.js";
import { rvFlag, heading, stats, pips, avatar, backLink, errorSummary } from "./v-common.js";
import { exampleData } from "./demo.js";
import { levelNames } from "./core.js";
import { greetingFor } from "./content/language.js";
import { introPlayer } from "./v-help.js";
import { tip } from "./v-common.js";
import { TIPS, GREET } from "./copy.js";
import { tourActive, startTour, skipTour } from "./v-tour.js";
import { tourHash, TOUR_SKILL } from "./tour.js";
import { noticeSection, dayNameSection } from "./v-extra.js";
import { lookSvg, sceneSvg, progressSvg } from "./art3.js";
import { welcomeBackdrop } from "./v-map.js";
import { itemName, titleFor } from "./content/wardrobe.js";

const P = () => currentPlayer(ctx.data);
const starsAt = (p, id) => p.placeStars[id] ?? 0;

// ---- welcome -------------------------------------------------------------------------------------------------------------------------
export function viewWelcome() {
  let errors = {}; let showIntro = !ctx.data.help.intro;
  const root = h("div", { class: "view welcome" }); const bd = welcomeBackdrop();
  const finishIntro = () => { ctx.commit({ ...ctx.data, help: { ...ctx.data.help, intro: true } }); showIntro = false; ctx.say("Now pick a nickname."); draw(); document.getElementById("welcome-h")?.focus(); };
  const draw = () => {
    if (showIntro) return put(root, bd, h("p", { class: "eyebrow" }, "Akwaaba! Welcome"), h("h1", { tabindex: "-1", id: "welcome-h" }, "Welcome to Accra Streets"), introPlayer(finishIntro), h("p", {}, h("button", { class: "btn ghost small", type: "button", onclick: finishIntro }, "Skip the welcome")), h("p", { class: "muted small" }, "Prefer to read it later? It is in Help, at the top of every page."));
    const form = h("form", { class: "welcomeform", novalidate: true, onsubmit: (e) => {
      e.preventDefault(); const nick = val(form, "nick"); const avatarId = form.querySelector("input[name=avatar]:checked")?.value ?? AVATARS[0].id;
      const r = addPlayer(ctx.data, nick, avatarId); if (!r.ok) { errors = { nick: r.error }; draw(); document.getElementById("err-summary")?.focus(); return; }
      ctx.commit(r.data); ctx.say(`Welcome, ${cleanNick(nick)}.`); ctx.go("#/");
    } },
      errorSummary(errors),
      field({ id: "nick", label: "Pick a nickname", hint: "Make one up. Please do not use your real name, a number or an address.", max: 20 }, errors),
      h("button", { class: "btn ghost small", type: "button", onclick: () => { const w = NICK_WORDS[Math.floor(Math.random() * NICK_WORDS.length)], t = NICK_THINGS[Math.floor(Math.random() * NICK_THINGS.length)]; document.getElementById("nick").value = `${w} ${t}`; ctx.say("A nickname was filled in for you."); } }, icon("spark"), " Surprise me"),
      h("fieldset", { class: "avatars" }, h("legend", {}, "Choose your picture"), AVATARS.map((a, i) => h("label", { class: "avopt" }, h("input", { type: "radio", name: "avatar", value: a.id, checked: i === 0 }), art(avatarSvg(a.id, 56)), h("span", {}, a.name)))),
      h("div", { class: "row" }, h("button", { class: "btn", type: "submit" }, "Start exploring"), h("button", { class: "btn ghost", type: "button", onclick: () => { ctx.commit(exampleData()); ctx.say("The example is open."); ctx.go("#/"); } }, "Look at an example first")));
    put(root, bd,
      h("section", { class: "hero" }, h("p", { class: "eyebrow" }, "Accra Streets"), heading("Learn on the streets you know."), h("p", { class: "lede" }, "Walk around an illustrated map of Accra. Shop at the mall, ride a trotro, trade at Makola, weigh the catch at Jamestown, and listen to a storyteller. Every mission teaches maths or reading, using cedis and places you know.")),
      h("div", { class: "card" }, h("h2", {}, "Who is playing?"), h("p", { class: "muted" }, "Everything stays on this phone. No account, no sign-up and nothing is sent anywhere."), form),
      h("p", { class: "muted small" }, "The first version was reviewed by a Ghanaian reviewer. New parts are still waiting for review. ", h("a", { href: "#/about" }, "Read about it"), "."));
  };
  draw(); return root;
}

// ---- the map -------------------------------------------------------------------------------------------------------------------------
function boardCards(p) {
  const rows = missionBoard(p, ctx.data.settings, todayIso());
  return h("ul", { class: "board" }, rows.map((r) => { const s = skillById(r.skill), pl = placeById(r.place), lv = levelFor(p, r.skill);
    return h("li", { class: "card boardcard" }, h("p", { class: "eyebrow" }, pl.name), h("h3", {}, s.name), h("p", { class: "muted" }, `${levelNames[lv]} · ${r.why}`), h("a", { class: "btn small", href: `#/play/${r.skill}/${lv}/${randomSeed()}` }, "Start this mission", h("span", { class: "sr" }, `: ${s.name} at ${pl.name}`))); }));
}
export function viewHome() {
  const p = P(); const phase = mapPhase(ctx.data.settings); const s = ctx.data.settings;
  const mp = mapSection(p);
  const wd = stringById(WORDS_OF_THE_DAY[new Date().getDate() % WORDS_OF_THE_DAY.length]); const now = new Date(); const g = greetingFor(now.getHours()); const hp = ctx.data.help; const tourOn = tourActive();
  return h("div", { class: "view home" },
    h("section", { class: "hero compact" }, h("p", { class: "eyebrow", lang: "tw" }, `${g.hello}! Akwaaba`), heading(`${GREET[now.getHours() < 12 ? "morning" : now.getHours() < 17 ? "afternoon" : "evening"]}, ${p.nick}`), h("p", { class: "muted" }, `${g.hello} means “${g.english}” in Twi. Awaiting a Twi speaker's check.`), stats(p)),
    h("section", { "aria-labelledby": "h-map" }, h("h2", { id: "h-map" }, "Walk around Accra"), h("p", { class: "muted" }, "Tap a place to visit it. ", MAP_NOTE, " Prices and people in this game are invented."),
      tip("map", TIPS.map), mp.host, mp.note, mp.walkNote, h("p", { class: "row" }, mp.toggle, h("a", { class: "btn ghost small", id: "list-link", href: "#/places" }, icon("list"), " Open the list of places instead"), h("a", { class: "btn ghost small", href: "#/hard" }, icon("bulb"), " Practise what I find hard"))),
    !tourOn && hp.tour === "todo" ? h("section", { class: "card invite", "aria-labelledby": "h-tour" }, h("h2", { id: "h-tour" }, "New here? Take the tour"), h("p", {}, "Maa Efua will walk you through your first mission. It takes about two minutes."), h("div", { class: "row" }, h("button", { class: "btn", type: "button", onclick: startTour }, "Start the tour"), h("button", { class: "btn ghost", type: "button", onclick: skipTour }, "No thanks"))) : null,
    !p.placed && hp.tour !== "todo" && !tourOn ? h("section", { class: "card invite", "aria-labelledby": "h-place" }, h("h2", { id: "h-place" }, "Find your starting place"), h("p", {}, "Six quick questions so the game starts at the right level. You can skip it."), h("div", { class: "row" }, h("a", { class: "btn", href: "#/placement" }, "Start the six questions"), h("button", { class: "btn ghost", type: "button", onclick: () => { ctx.commit({ ...ctx.data, players: ctx.data.players.map((x) => (x.id === p.id ? { ...x, placed: true } : x)) }); ctx.say("Skipped."); ctx.refresh(); } }, "Not now"))) : null,
    !p.picked && !tourOn ? h("section", { class: "card invite", "aria-labelledby": "h-pickchar" }, h("h2", { id: "h-pickchar" }, "Pick your character"), h("p", {}, "Choose who walks around the map for you. There are ten looks, and you can change any time."), h("div", { class: "row" }, h("a", { class: "btn", href: "#/dress" }, icon("user"), " Pick my character"), h("button", { class: "btn ghost", type: "button", onclick: () => { ctx.commit({ ...ctx.data, players: ctx.data.players.map((x) => (x.id === p.id ? { ...x, picked: true } : x)) }); ctx.refresh(); } }, "Keep this one"))) : null,
    (p.fresh ?? []).length && !tourOn ? h("section", { class: "notice good", "aria-labelledby": "h-fresh" }, h("h2", { id: "h-fresh" }, "New in your wardrobe!"), h("p", {}, p.fresh.map(itemName).join(", ") + (p.fresh.length === 1 ? " is" : " are") + " yours now."), h("a", { class: "btn small", href: "#/dress" }, "Open my wardrobe")) : null,
    h("section", { "aria-labelledby": "h-board" }, h("h2", { id: "h-board" }, "Missions for you today"), boardCards(p)),
    noticeSection(p),
    h("section", { class: "daily", "aria-labelledby": "h-word" }, h("h2", { id: "h-word" }, "A word in Twi"), h("div", { class: "card" }, h("p", { class: "quote", lang: "tw" }, wd.text), h("p", { class: "muted" }, `means “${wd.english}” in English.`), h("p", { class: "tiny" }, "Awaiting a Twi speaker's check. No recording is included yet."), rvFlag(wd.id))));
}

// ---- places --------------------------------------------------------------------------------------------------------------------------
export function viewPlaces() {
  const p = P(); const s = ctx.data.settings;
  return h("div", { class: "view" }, heading("All the places"), h("p", { class: "muted" }, "The same places as the map, in a list."), h("a", { class: "btn ghost small", href: "#/" }, icon("map"), " Back to the map"),
    h("ul", { class: "places" }, PLACES.map((pl) => { const open = placeOpen(p, s, pl.id); const n = starsAt(p, pl.id);
      return h("li", { class: "card placecard" + (open ? "" : " locked") }, h("h2", {}, h("a", { href: `#/place/${pl.id}` }, pl.name)), h("p", {}, pl.what), h("p", { class: "muted" }, open ? (n ? `You have ${plural(n, "star")} here.` : "Open. Come and look.") : `Locked. It opens at ${plural(pl.unlock, "star")}. You have ${p.stars}.`), h("a", { class: "btn small" + (open ? "" : " ghost"), href: `#/place/${pl.id}` }, open ? "Visit" : "See what is here")); })));
}
function learnBox(id) {
  const sk = skillsAt(id); if (!sk.length) return null; const lo = Math.min(...sk.map((s) => s.year[0])), hi = Math.max(...sk.map((s) => s.year[1]));
  return h("section", { class: "card learnbox", "aria-labelledby": "h-learn" }, h("h2", { id: "h-learn" }, "What will I learn?"), h("p", { class: "muted" }, `${plural(sk.length, "skill")} here, from about P${lo} to P${hi}. Year levels are approximate.`), h("ul", { class: "learnlist" }, sk.map((s) => h("li", {}, s.name))));
}
export function viewPlace(id) {
  const pl = placeById(id); if (!pl) return null; const p = P(); const s = ctx.data.settings; const open = placeOpen(p, s, id); const who = characterById(pl.who);
  if (open && !p.met.includes(pl.who)) ctx.data = markMet(ctx.data, p.id, pl.who), ctx.commit(ctx.data);
  return h("div", { class: "view place", "data-place": id },
    backLink("#/", "Back to the map"),
    h("div", { class: "vignette-wrap" }, art(sceneSvg(id))),
    h("section", { class: "scene" }, h("div", { class: "who" }, art(figureSvg(who, 112))), h("div", { class: "bubble" }, h("h1", { tabindex: "-1" }, pl.name), h("p", { class: "muted" }, pl.what), open ? h("p", { class: "say" }, h("strong", {}, who.name + ": "), `“${who.hello}”`) : h("p", {}, `This place is locked. It opens when you have ${plural(pl.unlock, "star")}. You have ${p.stars}. Earn stars at the places that are open.`), rvFlag("char-" + who.id))),
    h("ul", { class: "facts" }, pl.facts.map((f) => h("li", {}, f.text, " ", rvFlag(f.id)))),
    open ? learnBox(id) : null,
    open ? tip("place", TIPS.place) : tip("locked", TIPS.locked),
    id === "arts" && open ? h("section", { class: "card" }, h("h2", {}, "Rhythm studio"), h("p", {}, "Clap along with Nana Akua. See the beats, and sound is optional."), h("a", { class: "btn", href: "#/rhythm" }, "Open the rhythm studio")) : null,
    open ? h("section", { "aria-labelledby": "h-miss" }, h("h2", { id: "h-miss" }, "Missions here"), h("p", { class: "muted small" }, "Prices and people here are invented. Year levels are approximate."),
      h("ul", { class: "skills" }, skillsAt(id).map((sk) => { const st = skillState(p, sk.id); const rec = levelFor(p, sk.id);
        return h("li", { class: "card skillcard" }, h("h3", {}, sk.name), rvFlag("mission-" + sk.id), h("p", { class: "tiny" }, `About ${yearLabel(sk)} (approximate)`), pips(st.box), h("p", { class: "muted" }, `Suggested: ${levelNames[rec]}, ${sk.levels[rec - 1]}.`),
          h("div", { class: "row" }, h("a", { class: "btn small", href: tourActive() && sk.id === TOUR_SKILL ? tourHash : `#/play/${sk.id}/${rec}/${randomSeed()}` }, "Start", h("span", { class: "sr" }, ` ${sk.name}, ${levelNames[rec]}`)), [1, 2, 3].filter((l) => l !== rec).map((l) => h("a", { class: "btn ghost small", href: `#/play/${sk.id}/${l}/${randomSeed()}` }, levelNames[l], h("span", { class: "sr" }, ` for ${sk.name}`)))));
      }))) : h("div", { class: "notice soft" }, h("p", {}, "Keep playing at the open places to earn stars and unlock this one."), h("a", { class: "btn small", href: "#/places" }, "See the open places")));
}

// ---- players, me, friends ------------------------------------------------------------------------------------------------------------
export function viewPlayers() {
  let errors = {}; const root = h("div", { class: "view" });
  const draw = () => {
    const d = ctx.data;
    const form = h("form", { novalidate: true, class: "card", onsubmit: (e) => { e.preventDefault(); const r = addPlayer(ctx.data, val(form, "nick"), form.querySelector("input[name=avatar]:checked")?.value); if (!r.ok) { errors = { nick: r.error }; draw(); document.getElementById("err-summary")?.focus(); return; } ctx.commit(r.data); ctx.say("New player added."); ctx.go("#/"); } },
      h("h2", {}, "Add a player"), errorSummary(errors), field({ id: "nick", label: "Nickname", hint: "Made up, no real names.", max: 20 }, errors),
      h("fieldset", { class: "avatars" }, h("legend", {}, "Picture"), AVATARS.map((a, i) => h("label", { class: "avopt" }, h("input", { type: "radio", name: "avatar", value: a.id, checked: i === 0 }), art(avatarSvg(a.id, 48)), h("span", {}, a.name)))), h("button", { class: "btn", type: "submit" }, "Add player"));
    put(root, heading("Who is playing?"), h("p", { class: "muted" }, "Share the phone: tap your picture to play as you."),
      h("ul", { class: "players" }, d.players.map((p) => h("li", {}, h("button", { class: "playerbtn", type: "button", "aria-pressed": String(p.id === d.current), onclick: () => { ctx.commit(switchPlayer(ctx.data, p.id)); ctx.say(`Now playing as ${p.nick}.`); ctx.go("#/"); } }, avatar(p.avatar, 56), h("span", { class: "pname" }, p.nick), h("span", { class: "muted" }, `${plural(p.stars, "star")}`), p.id === d.current ? h("span", { class: "tag" }, "Playing now") : null)))),
      d.players.length < MAX_PLAYERS ? form : h("p", { class: "muted" }, `This phone has ${MAX_PLAYERS} players already.`));
  };
  draw(); return root;
}
export function viewMe() {
  const p = P(); const code = makeCode(p, todayIso()); let copied = false;
  const status = h("p", { role: "status", class: "tiny" }, "");
  const rows = SKILLS.filter((s) => skillState(p, s.id).seen > 0);
  const lit = new Set(Object.keys(p.placeStars).filter((id) => p.placeStars[id] > 0)); const open = new Set(PLACES.filter((pl) => placeOpen(p, ctx.data.settings, pl.id)).map((pl) => pl.id));
  return h("div", { class: "view" }, heading(`${p.nick}'s stickers and stars`), stats(p),
    h("section", { class: "card mychar", "aria-labelledby": "h-char" }, h("div", { class: "mychar-row" }, art(lookSvg(p.look, 104)), h("div", {}, h("h2", { id: "h-char" }, "My character"), h("p", { class: "dress-title" }, titleFor(p).name), h("p", { class: "muted" }, "This is the character who walks around the 3D map for you."), h("a", { class: "btn small", href: "#/dress" }, icon("user"), " Character and wardrobe")))),
    h("section", { class: "card", "aria-labelledby": "h-prog" }, h("h2", { id: "h-prog" }, "My Accra, lighting up"), h("div", { class: "progwrap" }, art(progressSvg(lit, open))), h("p", {}, lit.size ? `You have lit up ${lit.size} of ${PLACES.length} places: ${PLACES.filter((pl) => lit.has(pl.id)).map((pl) => pl.short).join(", ")}.` : `No places lit up yet. Earn a star at a place and it glows here.`), h("p", { class: "muted small" }, `${open.size} of ${PLACES.length} places are open to you.`)),
    h("section", { "aria-labelledby": "h-st" }, h("h2", { id: "h-st" }, "Sticker book"), h("ul", { class: "stickers" }, BADGES.map((b) => { const got = p.badges.includes(b.id); return h("li", { class: "sticker-card" + (got ? " got" : "") }, art(badgeSvg(b, got)), h("strong", {}, b.name), h("span", { class: "muted" }, got ? "Collected" : "Not yet: " + b.desc), rvFlag(b.id)); }))),
    dayNameSection(),
    h("section", { class: "card", "aria-labelledby": "h-cert" }, h("h2", { id: "h-cert" }, "Certificates to print"), h("p", { class: "muted" }, "A fun certificate for your stars, or for any sticker you have collected."), h("ul", { class: "certlinks" }, h("li", {}, h("a", { class: "btn small", href: "#/certificate/stars" }, "Print my stars certificate")), BADGES.filter((b) => p.badges.includes(b.id)).map((b) => h("li", {}, h("a", { class: "btn ghost small", href: `#/certificate/badge/${b.id}` }, `Print: ${b.name}`))))),
    h("section", { "aria-labelledby": "h-sk" }, h("h2", { id: "h-sk" }, "What I can do"), rows.length ? h("ul", { class: "skilllist" }, rows.map((s) => h("li", {}, h("span", { class: "sname" }, s.name), pips(skillState(p, s.id).box)))) : h("p", { class: "muted" }, "Finish a mission and your skills will show up here.")),
    h("section", { class: "card", "aria-labelledby": "h-code" }, h("h2", { id: "h-code" }, "My code for my teacher"), h("p", { class: "muted" }, "This code shows your nickname, stars and skill boxes. It has nothing else about you. Copy it and give it to your teacher."), h("textarea", { class: "code", readonly: true, rows: 3, "aria-label": "My code", onfocus: (e) => e.target.select() }, code),
      h("button", { class: "btn small", type: "button", onclick: async () => { try { await navigator.clipboard.writeText(code); put(status, "Copied."); } catch { put(status, "Select the code and copy it."); } ctx.say(status.textContent); } }, icon("copy"), " Copy my code"), status),
    h("p", {}, h("a", { class: "btn ghost small", href: "#/players" }, icon("people"), " Switch player")));
}
export function viewFriends() {
  const p = P();
  return h("div", { class: "view" }, heading("Friends around town"), h("p", { class: "muted" }, "Everyone here is made up for this game. Visit their places to say hello."),
    h("ul", { class: "friends" }, CHARACTERS.map((c) => { const pl = PLACES.find((x) => x.who === c.id); const met = p.met.includes(c.id);
      return h("li", { class: "card friend" + (met ? "" : " unmet") }, art(figureSvg(c, 84)), h("h2", {}, c.name), h("p", { class: "muted" }, c.job), met ? h("p", {}, `“${c.hello}”`) : h("p", { class: "muted" }, `Visit ${pl.name} to meet ${c.name}.`), h("a", { class: "btn ghost small", href: `#/place/${pl.id}` }, "Go to " + pl.name), rvFlag("char-" + c.id)); })));
}

// ---- look and sound ----------------------------------------------------------------------------------------------------------------------
export function viewLook() {
  const s = ctx.data.settings; const set = (patch) => { ctx.commit({ ...ctx.data, settings: { ...ctx.data.settings, ...patch } }); ctx.refresh(); };
  const radios = (name, label, opts, cur) => h("fieldset", {}, h("legend", {}, label), h("div", { class: "seg" }, opts.map(([v, t]) => h("label", { class: "segopt" }, h("input", { type: "radio", name, value: v, checked: cur === v, onchange: () => set({ [name]: name === "volume" ? Number(v) : v }) }), h("span", {}, t)))));
  return h("div", { class: "view" }, heading("Look and sound"), h("p", { class: "muted" }, "Change how Accra Streets looks and sounds on this phone."),
    h("div", { class: "card stack" },
      radios("theme", "Colours", [["day", "Day"], ["night", "Night"], ["contrast", "High contrast"], ["auto", "Golden hour (follows the clock)"]], s.theme === "golden" ? "auto" : s.theme),
      radios("map3d", "Which map", [["auto", "Choose for me"], ["3d", "3D map"], ["simple", "Simple map"]], s.map3d),
      radios("mapTime", "The map's time of day", [["auto", "Follow the clock"], ["day", "Day"], ["golden", "Golden hour"], ["night", "Night"]], s.mapTime),
      h("div", {}, h("p", { class: "label" }, "Text size"), h("div", { class: "row" }, h("button", { class: "btn ghost small", type: "button", disabled: s.size <= 1, onclick: () => set({ size: s.size - 1 }) }, icon("minus"), " Smaller"), h("span", { class: "tag", role: "status" }, `Size ${s.size} of 5`), h("button", { class: "btn ghost small", type: "button", disabled: s.size >= 5, onclick: () => set({ size: s.size + 1 }) }, icon("plus"), " Bigger"))),
      radios("light", "Light mode (no moving pictures, good for old phones)", [["auto", "Choose for me"], ["on", "On"], ["off", "Off"]], s.light),
      radios("volume", "Sound volume", [[1, "1 Quiet"], [2, "2"], [3, "3"], [4, "4"], [5, "5 Loud"]].map(([v, t]) => [String(v), t]), String(s.volume)),
      h("label", { class: "check" }, h("input", { type: "checkbox", checked: s.sound, onchange: (e) => set({ sound: e.target.checked }) }), " Little sounds: coins, footsteps, a chime when I arrive and a soft hum on the map (off until you choose)"),
      h("p", { class: "tiny" }, "Everything that makes a sound also shows something on the screen."), h("p", {}, h("a", { class: "btn ghost small", href: "#/dress" }, icon("user"), " Change my character")),
      h("label", { class: "check" }, h("input", { type: "checkbox", checked: s.beatClock, onchange: (e) => set({ beatClock: e.target.checked }) }), " Quick bonus: earn extra cedis for a quick right answer (never a penalty)")));
}
