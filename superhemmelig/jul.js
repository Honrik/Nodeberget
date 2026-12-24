const parcel = "61wJURwXalF4HZsrumeFNWWCeEceUG7vb3wQqA0syQD+aEMs6Yr3H2R6zG6TqzQSfwpOm/JPOUP+kzuF7mdehjP2TUqKRqceD/r1Gf+thPqc1ISQvJLt7lejDpO2wcDH6nxqQcFu1oF1Fb8tx295oPd3+RSPEUAxB9dO+qIbfTbZ6akiuyxsAk+rnAfuErYm4DS8w5BuQWoXhtwzKPKnm97tJXHYg+/V4j1GDSfeTTy+2+WpwCCJ6zlBKRvjJgD02Sh/VEgiXd3UjzCljEXp1ZECtnI3QHlUV9y8Epkp1eCwfKpFLb6MJVIxcmMGNmo3POMtdHLxp7+4jS8sDlQ6JqSOds7pwhhHhzpGibritUa1daILXeHXjSiCjafVYPxPhyrJ4dUvAY+Hrx6l4xEXYnqcW0Q50CSFwPFthqwofqdluMaAVHV3jO2e9Hl59cne13lvIoVEuDt0FCwmr21IqbXHwrPfyooifuRJlK7a5rfvQYIwrfUiR8W8af/X2L1a0SxmZXLyNJ6gP+fmT3ROs5mlsnfXlfZFGCExtc+EYYe/3sCtQe1TXpVIMSqKgHvWeJcxiv454qYxI3rV+XyWUfnSnZHlZMTR47mcwgSWl8i3fIsnzeTfNCbjSVkthOCY+6vIUlfVyfY9rcZM9K9Pff8dYsdmFSnTr2459Hbp7EP0ioSa5M/hcVErPM25jY8rS3rW/3BHkkcEfr/FenyfSZ3evrxJYMaGFSGqYpJjpfLA/jdW7oegE1WmHfH+7FntrNaJk1B1VZ3qxxbJWBqN7bpJ5G/0T0Na9wEt4aqbjeqlu/NNE3anukvp0WPlI2SxEJvtfkdEmBK2oriadkJEpV1pUEGn1vJaCU8Hcek64Anojn8xPnMCrtLzq2oOlwJt7kbIgR39wjBhoi+K+Uk1xE/loziTu6aBTKYRVzyJHSrKdDeDldA4m3n00sET493DcgBWsshbPCxRSyWkk+G8jASWuJUHtkTSUBO2KtH1qpbarHp4fGHokYs1P7Ru1q2BsJDyLb90HqebR1e064CuVC/wJLRccrwqG5ScoCidvCwB69P8UUN3jcMJDzfZsEGx57XSpLv42GVQ0tQ=";
const stage = document.querySelector("#stage");
const meter = document.querySelector("#meter");
const message = document.querySelector("#message");
const input = document.querySelector("#key");
const storageKey = "nodeberget-jul-4";
const games = [words, stars, cellar, path, lock];
let gift, level;

async function unpack(password) {
  const bytes = Uint8Array.from(atob(parcel), c => c.charCodeAt(0));
  const subtle = crypto.subtle;
  const raw = await subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveKey"]);
  const key = await subtle.deriveKey({
    name:"PBKDF2", hash:"SHA-256", salt:bytes.slice(0,16), iterations:600000
  }, raw, {name:"AES-GCM", length:256}, false, ["decrypt"]);
  const clear = await subtle.decrypt({name:"AES-GCM", iv:bytes.slice(16,28)}, key, bytes.slice(28));
  return JSON.parse(new TextDecoder().decode(clear));
}

document.querySelector("form").onsubmit = async event => {
  event.preventDefault();
  if (!window.crypto?.subtle) {
    message.textContent = "Åpne siden med HTTPS eller på localhost.";
    return;
  }
  const submit = event.currentTarget.querySelector("button");
  submit.disabled = true;
  try {
    gift = await unpack(input.value.toLowerCase());
  } catch {
    message.textContent = "Det var ikke riktig passord. Prøv igjen!";
    submit.disabled = false;
    input.select();
    return;
  }
  input.value = "";
  level = 0;
  try {
    const saved = Number(sessionStorage.getItem(storageKey));
    if (Number.isInteger(saved) && saved > 0 && saved < games.length) level = saved;
  } catch {}
  meter.hidden = false;
  render();
};

function progress() {
  meter.querySelector("progress").max = games.length;
  meter.querySelector("small").textContent = level + " av " + games.length + " oppgaver løst";
  meter.querySelector("progress").value = level;
}
function render() {
  progress();
  message.textContent = "";
  if (level === games.length) reveal();
  else games[level]();
  stage.querySelector("h2").tabIndex = -1;
  stage.querySelector("h2").focus({preventScroll:true});
}
function solved(text) {
  level++;
  try { sessionStorage.setItem(storageKey, level); } catch {}
  progress();
  message.textContent = "";
  stage.innerHTML = `<h2>${level===games.length?"Riktig!":"Helt riktig!"}</h2><p>${text}</p><button class="primary">${level===games.length?"Pakk opp gaven":"Neste oppgave"}</button>`;
  const button = stage.querySelector("button");
  button.onclick = render;
  button.focus();
}
function board(title, intro, hint, count, onClick) {
  stage.innerHTML = `<h2>${title}</h2><p>${intro}</p><div class="board"></div><div class="tools"><button>Start på nytt</button></div>${help(hint)}`;
  const grid = stage.querySelector(".board");
  stage.querySelector(".tools button").onclick = render;
  if (count===9) grid.classList.add("words");
  return Array.from({length:count}, (_,i)=>{
    const b = document.createElement("button");
    b.setAttribute("aria-label","Rad "+(Math.floor(i/6)+1)+", kolonne "+(i%6+1));
    b.setAttribute("aria-pressed","false");
    b.onclick = () => {message.textContent=""; onClick(i)};
    grid.append(b);
    return b;
  });
}
function words() {
  const order = [4,1,6,8,3,0,2,7,5];
  const chosen = new Set();
  let groupsFound = 0;
  const cells = board("Tre av samme slag","Finn tre ord som hører sammen. Velg dem i hvilken rekkefølge du vil. Finn alle tre gruppene.","Tenk på hva vi har i vinglasset, hva vi fisker og hva vi tar med i båten.",9,i=>{
    if (chosen.has(i)) chosen.delete(i);
    else chosen.add(i);
    cells[i].setAttribute("aria-pressed",chosen.has(i));
    if (chosen.size !== 3) return;
    const group = Math.floor(order[i]/3);
    const match = [...chosen].every(j=>Math.floor(order[j]/3)===group);
    for (const j of chosen) {
      cells[j].disabled = match;
      cells[j].setAttribute("aria-pressed",match);
    }
    chosen.clear();
    if (!match) {
      message.textContent = "De tre passer ikke helt sammen. Prøv igjen!";
      return;
    }
    message.textContent = gift.groups[group][0]+" ✓";
    if (++groupsFound===3) solved("Du har styr på både rødvin, fisk og båtutstyr!");
  });
  cells.forEach((b,i)=>{
    b.removeAttribute("aria-label");
    b.textContent = gift.groups[Math.floor(order[i]/3)][order[i]%3+1];
  });
}
function stars() {
  const placed = new Set([gift.star]);
  const cells = board("Julestjernene","Plasser én stjerne i hver rad og kolonne. Stjernene kan ikke berøre hverandre, heller ikke på skrå. Den første står fast. Rutene med kryss er sperret. Trykk på nytt for å fjerne en stjerne","Se på kolonne 2. Hvilken rad har plass til en stjerne der?",36,i=>{
    if (placed.has(i)) placed.delete(i);
    else placed.add(i);
    draw();
  });
  function draw() {
    // Earlier stars keep their places. Recheck later ones after every removal.
    const valid = [];
    for (const i of placed) {
      const conflict = valid.some(j => {
        const dx = Math.abs(i%6-j%6);
        const dy = Math.abs(Math.floor(i/6)-Math.floor(j/6));
        return dx===0 || dy===0 || (dx===1 && dy===1);
      });
      if (!conflict) valid.push(i);
    }
    cells.forEach((cell,i)=>{
      if (gift.blocked.includes(i)) return;
      const conflict = placed.has(i) && !valid.includes(i);
      cell.textContent = placed.has(i) ? "★" : "";
      cell.setAttribute("aria-pressed",placed.has(i));
      cell.setAttribute("aria-invalid",conflict);
      cell.classList.toggle("conflict",conflict);
    });
    if (valid.length !== placed.size) {
      message.textContent="Røde stjerner står i konflikt. Trykk på en stjerne for å fjerne den";
    } else if (valid.length===6) {
      solved("Seks stjerner lyser over Flekkerøya. Nå venter vinkjelleren!");
    }
  }
  for (const i of gift.blocked) {
    cells[i].disabled=true;
    cells[i].className="blocked";
    cells[i].textContent="×";
    cells[i].setAttribute("aria-label",cells[i].getAttribute("aria-label")+", sperret");
  }
  draw();
  cells[gift.star].disabled=true;
  cells[gift.star].className="fixed";
}
function path() {
  const route=gift.route;
  const steps=[route[0]];
  const cells=board("Veien hjem","Dra fra 1 eller trykk deg frem. Gå vannrett eller loddrett gjennom alle rutene én gang. Følg tallene i rekkefølge og avslutt på 9.","Gå tre ruter mot høyre fra 1, så én ned og én til høyre. Fra 2 går du opp igjen.",36,i=>{
    const last=steps.at(-1);
    if (steps.includes(i)) {
      steps.splice(steps.indexOf(i)+1);
      draw();
      return;
    }
    if (Math.abs(i%6-last%6)+Math.abs(Math.floor(i/6)-Math.floor(last/6))!==1) {
      message.textContent="Velg en rute rett ved siden av den gylne rammen.";
      return;
    }
    const next=route.find(n=>!steps.includes(n));
    if (route.includes(i) && i!==next) {
      message.textContent="Neste tall er "+(route.indexOf(next)+1)+".";
      return;
    }
    if (i===route.at(-1) && steps.length!==cells.length-1) {
      message.textContent="Fyll alle rutene før du går i mål.";
      return;
    }
    steps.push(i);
    draw();
    if (steps.length===cells.length) solved("Nå gjenstår bare den siste koden!");
  });
  const grid = cells[0].parentElement;
  grid.classList.add("route");
  const at = (x,y) => cells.indexOf(document.elementFromPoint(x,y));
  let drag;
  grid.addEventListener("pointerdown", e => {
    if (!e.isPrimary || e.button !== 0) return;
    const i = cells.indexOf(e.target);
    if (i < 0) return;
    grid.setPointerCapture(e.pointerId);
    drag = {id:e.pointerId, x:e.clientX, y:e.clientY, last:i};
    cells[i].click();
  });
  grid.addEventListener("pointermove", e => {
    if (drag?.id !== e.pointerId) return;
    // Sample between pointer events so a fast swipe still visits each square.
    const dx=e.clientX-drag.x, dy=e.clientY-drag.y;
    const samples=Math.ceil(Math.hypot(dx,dy)/10);
    for (let n=1; n<=samples && grid.isConnected; n++) {
      const i=at(drag.x+dx*n/samples,drag.y+dy*n/samples);
      if (i<0 || i===drag.last) continue;
      drag.last=i;
      if (steps.includes(i) && i!==steps.at(-2)) continue;
      cells[i].click();
    }
    drag.x=e.clientX;
    drag.y=e.clientY;
  });
  grid.addEventListener("lostpointercapture", () => { drag=null; });
  const undo=document.createElement("button");
  undo.textContent="Angre";
  undo.onclick=()=>{steps.pop();message.textContent="";draw()};
  stage.querySelector(".tools").prepend(undo);
  function draw(){
    undo.disabled=steps.length===1;
    cells.forEach((b,i)=>{
      const num=route.indexOf(i)+1;
      const visited=steps.includes(i);
      b.textContent=num || (visited?"•":"");
      b.setAttribute("aria-label","Rad "+(Math.floor(i/6)+1)+", kolonne "+(i%6+1)+(num?", tall "+num:""));
      b.setAttribute("aria-pressed",visited);
      b.classList.toggle("trail",visited);
      b.classList.toggle("last",steps.at(-1)===i);
    });
  }
  draw();
}
function reveal(){
  stage.innerHTML=`<svg class="tree" viewBox="0 0 120 135" aria-hidden="true">
  <path fill="#eab878" d="M54 110h12v23H54z"/>
  <path fill="#56b8a1" d="M60 16 25 63h15L13 94h19L4 118h112L88 94h19L80 63h15Z"/>
  <path fill="#ffda84" d="m60 0 5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1Z"/>
  <path fill="none" stroke="#ffe2aa" stroke-width="3" d="M36 49q19 15 48 0M25 81q28 16 69-4M16 108q40 11 86-4"/>
  <g fill="#bd3536"><circle cx="53" cy="56" r="5"/><circle cx="76" cy="83" r="5"/><circle cx="40" cy="110" r="5"/></g></svg>
  <h2>${gift.heading}</h2><p><strong>${gift.gift}</strong></p><p>${gift.note}</p><p>${gift.extraNote}</p><p>${gift.sign}</p>`;
  for(let i=0;i<40;i++){
    const flake=document.createElement("span");
    flake.className="snow";
    flake.setAttribute("aria-hidden","true");
    flake.textContent="❄";
    flake.style.cssText=`left:${Math.random()*94}%;animation-duration:${6+Math.random()*9}s;animation-delay:-${Math.random()*12}s;font-size:${10+Math.random()*15}px`;
    document.querySelector("main").append(flake);
  }
}

function help(hint) {
  return `<details><summary>Et lite hint</summary>${hint}</details>
    <p class="help">Hvis du sitter virkelig fast, er det bare å slå på tråden!</p>`;
}

function cellar() {
  stage.innerHTML = `<h2>Vinkjelleren</h2>
    <p>Sett flaskene i riktig rekkefølge. Dra én flaske til en annen, eller trykk på to for å bytte plass.</p>
    <ol class="clues">
      <li>Rioja står rett til høyre for Brunello.</li>
      <li>Bordeaux står ikke ytterst.</li>
      <li>Barolo står to plasser til venstre for Amarone.</li>
      <li>Brunello står til venstre for Bordeaux.</li>
    </ol>
    <div class="shelf" aria-label="Vinhylle"></div>
    <div class="tools"><button class="primary">Sjekk svaret</button><button>Start på nytt</button></div>
    ${help("Prøv å plassere Brunello og Rioja sammen. Hvor kan de stå uten å stenge for Barolo og Amarone?")}`;
  const shelf = stage.querySelector(".shelf");
  const order = [3,4,1,2,0];
  let selected = -1, drag;
  const bottles = order.map((_,i)=>{
    const b=document.createElement("button");
    b.onclick=()=>{
      if (selected<0) selected=i;
      else swap(selected,i);
      draw();
    };
    shelf.append(b);
    return b;
  });
  function draw(){
    bottles.forEach((b,i)=>{
      const name=gift.wines[order[i]];
      b.innerHTML=`<span>${name}</span>`;
      b.dataset.wine=order[i];
      b.setAttribute("aria-label",(i+1)+". "+name);
      b.setAttribute("aria-pressed",selected===i);
    });
    message.textContent="";
  }
  function swap(a,b){
    [order[a],order[b]]=[order[b],order[a]];
    selected=-1;
  }
  shelf.onpointerdown=e=>{
    const from=bottles.indexOf(e.target.closest("button"));
    if(from<0 || !e.isPrimary || e.button!==0) return;
    shelf.setPointerCapture(e.pointerId);
    drag={from,id:e.pointerId,x:e.clientX};
  };
  function target(x){
    const box=shelf.getBoundingClientRect();
    return Math.max(0,Math.min(4,Math.floor(5*(x-box.left)/box.width)));
  }
  shelf.onpointermove=e=>{
    if(drag?.id!==e.pointerId) return;
    const dx=e.clientX-drag.x;
    const b=bottles[drag.from];
    b.style.transform=`translate(${dx}px,-8px)`;
    b.style.zIndex="2";
    bottles.forEach((item,i)=>item.classList.toggle("drop",i===target(e.clientX)));
  };
  function clearDrag(){
    bottles.forEach(b=>{b.style.transform="";b.style.zIndex="";b.classList.remove("drop")});
    drag=null;
  }
  shelf.onlostpointercapture=clearDrag;
  shelf.onpointerup=e=>{
    if(drag?.id!==e.pointerId) return;
    const from=drag.from, to=target(e.clientX);
    clearDrag();
    if(from===to) bottles[from].click();
    else {swap(from,to);draw()}
  };
  const [check,reset]=stage.querySelectorAll(".tools button");
  reset.onclick=render;
  check.onclick=()=>{
    if(order.every((id,i)=>id===i)) solved("Du har virkelig peiling på vin!");
    else message.textContent="Ikke helt ennå. Sjekk alle fire ledetrådene en gang til.";
  };
  draw();
}

// Count exact matches first so a repeated digit cannot claim the same place twice.
function score(guess, answer) {
  const spare = [];
  const marks = [...guess].map((digit,i)=>{
    if (digit===answer[i]) return "✓";
    spare.push(answer[i]);
    return "×";
  });
  return marks.map((mark,i)=>{
    if (mark==="✓") return mark;
    const pos=spare.indexOf(guess[i]);
    if (pos<0) return "×";
    spare.splice(pos,1);
    return "↔";
  });
}

function lock() {
  stage.innerHTML=`<h2>Den siste koden</h2>
    <p>Gaven har en firesifret kode. Samme siffer kan brukes flere ganger. Du har så mange forsøk du vil.</p>
    <form><label for="guess">Din kode</label>
      <input id="guess" type="text" inputmode="numeric" maxlength="4" pattern="[0-9]{4}" autocomplete="off" required>
      <button class="primary">Prøv koden</button>
    </form>
    <div class="legend">✓ Rett plass &nbsp; ↔ Feil plass &nbsp; × Ingen treff</div>
    <div class="attempts" aria-live="polite"></div>
    ${help("På vei til hytta kjører vi under sjøen. Hvor mange meter lang er Flekkerøytunnelen?")}`;
  const guess=stage.querySelector("#guess");
  const history=stage.querySelector(".attempts");
  guess.oninput=()=>{guess.value=guess.value.replace(/[^0-9]/g,"")};
  stage.querySelector("form").onsubmit=e=>{
    e.preventDefault();
    if(guess.value===gift.code){
      solved("Du har nå klart alle oppgavene. Du er vel veldig spent på hva gaven er?");
      return;
    }
    const marks=score(guess.value,gift.code);
    const row=document.createElement("div");
    row.innerHTML=marks.map((m,i)=>`<span data-mark="${m}">${guess.value[i]} ${m}</span>`).join("");
    history.prepend(row);
    history.scrollTop=0;
    guess.value="";
    guess.focus();
  };
}
