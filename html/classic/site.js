const lang = document.documentElement.lang;
const [prev, next, zoom] = {
  nb: ["Forrige bilde", "Neste bilde", "Forstørr"],
  en: ["Previous photo", "Next photo", "Enlarge"],
  de: ["Vorheriges Bild", "Nächstes Bild", "Vergrößern"]
}[lang];
function updateLanguageLinks() {
  document.querySelectorAll(".languages a").forEach(link => link.hash = location.hash);
}
updateLanguageLinks();
window.addEventListener("hashchange", updateLanguageLinks);
document.querySelectorAll(".languages a").forEach(link => {
  link.addEventListener("click", () => {
    try { localStorage.setItem("nodeberget-language", link.hreflang); } catch {}
  });
});
const photos = {
  "nb": {
    "banner": "Nodeberget fra svabergene",
    "livingroom": "Stua i første etasje",
    "pic01": "Utsikt fra terrassen",
    "kitchen": "Kjøkkenet",
    "pic02": "Fra stua mot sjøen",
    "pic03": "Peisestua i andre etasje",
    "bade2": "Hytta sett fra sjøen",
    "bade": "Et stup fra svabergene",
    "ute1": "Kveldslys på terrassen",
    "media/anker": "Ankeret ved hytta",
    "media/soverom": "Det blå soverommet med utsikt mot sjøen",
    "media/vika": "Badeplassen i Skålvik",
    "media/bad2": "Sjøutsikt fra badet i andre etasje",
    "media/bad1": "Badet i første etasje",
    "media/speil": "Morgensol på badet i første etasje",
    "fisk": "På fisketur",
    "parkering1": "Trappen fra parkeringsplassen",
    "boat-info.png": "Båtplass nummer én"
  },
  "en": {
    "banner": "Cabin seen from the coastal rocks",
    "livingroom": "Ground-floor living room",
    "pic01": "View from the terrace",
    "kitchen": "Kitchen",
    "pic02": "Sea view from the living room",
    "pic03": "Upstairs fireplace lounge",
    "bade2": "The cabin from the water",
    "bade": "Diving from the rocks",
    "ute1": "Evening light on the terrace",
    "media/anker": "Anchor by the cabin",
    "media/soverom": "Blue bedroom overlooking the sea",
    "media/vika": "Swimming spot in Skålvik",
    "media/bad2": "Sea view from the upstairs bathroom",
    "media/bad1": "Ground-floor bathroom",
    "media/speil": "Morning sun in the downstairs bathroom",
    "fisk": "Out fishing",
    "parkering1": "Steps from the car park",
    "boat-info.png": "Berth number one"
  },
  "de": {
    "banner": "Die Hütte von den Küstenfelsen aus",
    "livingroom": "Wohnzimmer im Erdgeschoss",
    "pic01": "Blick von der Terrasse",
    "kitchen": "Küche",
    "pic02": "Meerblick vom Wohnzimmer aus",
    "pic03": "Kaminzimmer im Obergeschoss",
    "bade2": "Die Hütte vom Wasser aus",
    "bade": "Sprung von den Felsen ins Meer",
    "ute1": "Abendlicht auf der Terrasse",
    "media/anker": "Anker an der Hütte",
    "media/soverom": "Blaues Schlafzimmer mit Meerblick",
    "media/vika": "Badestelle in Skålvik",
    "media/bad2": "Meerblick vom Bad im Obergeschoss",
    "media/bad1": "Bad im Erdgeschoss",
    "media/speil": "Morgensonne im Bad im Erdgeschoss",
    "fisk": "Beim Angeln",
    "parkering1": "Treppe vom Parkplatz",
    "boat-info.png": "Liegeplatz Nummer eins"
  }
}[lang];
const src = id => (id.startsWith("media/") ? "../classic/" : "../images/") + id + (id.includes(".") ? "" : ".jpg");
const arrow = '<svg width="24" height="18" viewBox="0 0 24 18" stroke="currentColor" fill="none" stroke-width="1.4"><path d="M1 9h21M15 2l7 7-7 7"/></svg>';
const slides = ["pic02","media/soverom","kitchen","livingroom","pic03","media/bad2","pic01","media/vika","banner"];
const controls = '<button data-step="-1" aria-label="' + prev + '">'+arrow+'</button><span aria-live="polite"></span><button data-step="1" aria-label="' + next + '">'+arrow+'</button>';
const dialog = document.querySelector("dialog");
dialog.querySelector(".controls").innerHTML = controls;
dialog.querySelector(".close").onclick = () => dialog.close();
let current = 0, enlarged = 0;
const count = (i,list) => String(i+1).padStart(2,"0")+" / "+list.length;
function show(step=0) {
  if (dialog.open) {
    enlarged = (enlarged+step+gallery.length)%gallery.length;
    const id = gallery[enlarged];
    Object.assign(dialog.querySelector("img"),{src:src(id),alt:photos[id]});
    dialog.querySelector("span").textContent = count(enlarged,gallery)+" · "+photos[id];
    return;
  }
  if (!info) return;
  current = (current+step+slides.length)%slides.length;
  const button = document.querySelector(".stage");
  const id = slides[current];
  button.href = src(id);
  button.dataset.photo = id;
  button.setAttribute("aria-label",zoom+" · "+photos[id]);
  Object.assign(button.firstElementChild,{src:src(id),alt:photos[id]});
  document.querySelector("aside.controls span").textContent = count(current,slides);
}

const info = document.querySelector("aside.controls");
if (info) info.innerHTML = controls;
const gallery = info ? [...slides] : [];
for (const link of document.querySelectorAll("a.photo")) {
  const id = Object.keys(photos).find(key => src(key) === link.getAttribute("href"));
  if (!id) continue;
  link.dataset.photo = id;
  if (!gallery.includes(id)) gallery.push(id);
}
const menu = document.querySelector("#menu");
document.addEventListener("click", event => {
  if (!menu.contains(event.target)) menu.open = false;
  const link = event.target.closest("[data-photo]");
  if (link && !event.ctrlKey && !event.metaKey) {
    event.preventDefault();
    enlarged = gallery.indexOf(link.dataset.photo);
    dialog.showModal();
    show();
  }
  const step = event.target.closest("[data-step]");
  if (step) show(Number(step.dataset.step));
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && menu.open) {
    menu.open = false;
    menu.querySelector("summary").focus();
  }
  if (event.key === "ArrowRight" || event.key === "ArrowLeft") show(event.key === "ArrowRight" ? 1 : -1);
});
show();
