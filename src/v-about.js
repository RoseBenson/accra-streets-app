// About, honest limits and privacy. Plain wording, written for children's families and for schools.
import { h } from "./ui.js";
import { heading } from "./v-common.js";
import { SKILLS } from "./skills.js";
import { REGISTRY } from "./content/index.js";
import { PLACES } from "./content/places.js";

export function viewAbout() {
  return h("div", { class: "view prose" }, heading("About Accra Streets"),
    h("p", { class: "lede" }, "Accra Streets teaches numeracy and literacy through a map of Accra. Children visit places they know, do missions with Ghanaian money, and listen to stories. It works on a cheap phone, with a weak connection or none at all."),
    h("h2", {}, "How it works"), h("ul", {}, h("li", {}, `${SKILLS.length} skills across ${PLACES.length} places, each with three levels, roughly from Primary 1 to Primary 6.`), h("li", {}, "A transparent, rule-based model keeps each skill in a box from 1 to 5. Missions get easier or harder to match, and a grown-up can see exactly why."), h("li", {}, "Hints and feedback come from fixed rules written by people. There is no AI service, no account and no internet connection needed after the first visit."), h("li", {}, "The map is a hand-made 3D town drawn on your own device, with no outside code or images. Drag to look around, pinch or scroll to zoom, double-tap to come home, or use the buttons and arrow keys. If a device cannot draw 3D, or Battery saver is on, the flat Simple map is used instead, and you can choose either in Look. The map is big on purpose. On a phone or tablet one finger still scrolls the page past it until you tap Enlarge, so it never traps you. Press Walk the town to see the streets at eye level."), h("li", {}, "Wrong answers get a kind \"have another look\", two hints and then the answer explained. Nothing is ever taken away.")),
    h("h2", {}, "Honest limits"),
    h("ul", {}, h("li", {}, h("strong", {}, "Part of it has been reviewed. "), `The original ${REGISTRY.filter((x) => x.status === "approved").length} Ghana-specific items were reviewed by a Ghanaian reviewer. The ${REGISTRY.filter((x) => x.status !== "approved").length} items added since then (places, stories, riddles, rhymes, prices, names and Twi words) are flagged as awaiting review. Open `, h("a", { href: "#/review" }, "Reviewer mode"), " to see them, new ones first."),
      h("li", {}, "It has not yet been reviewed by classroom teachers in Ghana."),
      h("li", {}, "The year levels are approximate. The game is not mapped to Ghana's national curriculum, and a teacher should check it against the curriculum."),
      h("li", {}, "It has not been tested with children."),
      h("li", {}, "All prices, shop names, characters and the trotro route are invented and only for practice. The map is an illustration and is not to scale. The little scenes at each place, the clothes patterns, hairstyles and the 3D landmarks are simple inventions, not accurate portraits of real buildings or real cloth, and are awaiting review."),
      h("li", {}, "The Twi words and Akan day names are not all checked yet: the new ones are awaiting a Twi speaker. Ga and Ewe are not included yet. No voice recordings are included: a computer voice is never used for Twi, Ga or Ewe, and a folder is ready for recordings made by people in the community."),
      h("li", {}, "The stories are original retellings of traditional trickster-tale themes, and the proverbs are well known ones whose origin is not claimed here. The kiosk fee rules are made up for practice."),
      h("li", {}, "The grown-up sum is a speed bump for small children. It is not security.")),
    h("h2", {}, "Looking after the phone"), h("p", {}, "The app turns off moving pictures automatically on very low-memory phones or when the data saver is on. You can change this under Look and sound."),
    h("p", {}, h("a", { href: "#/privacy" }, "Privacy for parents and schools"), " · ", h("a", { href: "#/review" }, "Reviewer mode"), " · ", h("a", { href: "#/" }, "Back to the map")));
}
export function viewPrivacy() {
  return h("div", { class: "view prose" }, heading("Privacy for parents and schools"),
    h("p", { class: "lede" }, "Accra Streets keeps everything on the phone it runs on. Nothing is sent anywhere."),
    h("h2", {}, "What is stored"), h("ul", {}, h("li", {}, "A made-up nickname and a picture for each player. We ask children not to use real names, and we refuse numbers, email addresses and web addresses."), h("li", {}, "Stars, cedis, stickers, the date of the last play, and which skills each child has practised and how well."), h("li", {}, "Settings such as colours and text size, and any notes a reviewer writes.")),
    h("h2", {}, "What is not stored or collected"), h("ul", {}, h("li", {}, "No real names, photos, voices, locations, accounts, passwords or contact details."), h("li", {}, "No tracking, no advertising, no analytics and no cookies for tracking."), h("li", {}, "The page is not allowed to make network requests at all, so it could not send anything even by mistake.")),
    h("h2", {}, "Where it is kept and how to delete it"), h("p", {}, "In this browser's own storage on this phone. A grown-up can delete one player, or everything, under Grown-up area, Data and privacy. Clearing the browser's site data also removes it."),
    h("h2", {}, "Sharing progress"), h("p", {}, "A child can copy a short code to a teacher. It holds the nickname, stars and skill boxes only. A teacher can paste several codes into the class view, which stays on that device."),
    h("p", {}, "This page explains how the app works. It is not a legal certification of any kind."), h("p", {}, h("a", { href: "#/about" }, "About Accra Streets"), " · ", h("a", { href: "#/" }, "Back to the map")));
}
