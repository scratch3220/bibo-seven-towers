"use strict";

// Each atlas cell is a complete character. The same art is used in the turn rail and on stage.
const bossCells = ["hound", "factory", "dream", "giant", "shadow", "mirror"];
const minionCells = ["guard", "bomb", "moth", "medic"];
function sprite(unit) {
  if (unit.kind === "mirror") return '<span aria-hidden="true" class="sprite shard"></span>';
  const hero = !!unit.element;
  const sheet = hero ? "heroes" : unit.art ? "bosses" : "minions";
  const cell = hero ? unit.id : unit.art ? bossCells.indexOf(unit.art) : minionCells.indexOf(unit.kind);
  const columns = sheet === "minions" ? 2 : 3;
  const x = (cell % columns) * 100 / (columns - 1);
  const y = Math.floor(cell / columns) * 100;
  return '<span aria-hidden="true" class="sprite ' + sheet + ' cell' + cell +
    '" style="background-position:' + x + '% ' + y + '%"></span>';
}

// Integer paths on a 16 × 16 grid keep the icons crisp at small sizes.
const glyphs = {
  tower: ['M1 15v-2h1V6H1V3h2v2h2V3h1V1h1V0h2v1h1v2h1v2h2V3h2v3h-1v7h1v2z','M4 7v2h1V7zm7 0v2h1V7zM7 4v3h2V4zm0 6v1H6v4h4v-4H9v-1z'],
  pause: ['M3 2h4v12H3zm6 0h4v12H9z'],
  close: ['M2 2h3v2h2v2h2V4h2V2h3v3h-2v2h-2v2h2v2h2v3h-3v-2H9v-2H7v2H5v2H2v-3h2V9h2V7H4V5H2z'],
  sound: ['M1 6h3V5h1V4h1V3h2v10H6v-1H5v-1H4v-1H1zm9-1h1v1h1v4h-1v1h-1zm2-3h1v1h1v2h1v6h-1v2h-1v1h-1v-2h1V4h-1z'],
  mute: ['M1 6h3V5h1V4h1V3h2v10H6v-1H5v-1H4v-1H1zm8-1h2v1h1v1h1V6h1V5h2v2h-1v2h1v2h-2v-1h-1V9h-1v1h-1v1H9V9h1V7H9z'],
  book: ['M1 3h5v1h4V3h5v10h-5v1H6v-1H1z','M3 5h3v1h1v6H6v-1H3zm10 0h-3v1H9v6h1v-1h3z'],
  history: ['M1 2h14v11H7v1H5v1H3v-2H1z','M3 4h10v2H3zm0 4h7v2H3z'],
  basic: ['M11 1h4v4h-1v1h-1v1h-1v1h-1v1h-1v1H9v1H8v1h1v2H7v-1H6v-1H5v1H4v1H3v1H1v-2h1v-1h1v-1h1v-1H3V9H2V7h2v1h1V7h1V6h1V5h1V4h1V3h1V2h1z','M11 3h2v1h-1v1h-1v1h-1v1H9v1H8v1H7V8h1V7h1V6h1V5h1zM3 8h1v1h1v1h1v1h1v1h1v1H7v-1H6v-1H5v-1H4V9H3z'],
  skill: ['M7 0h2v4h1v2h2v1h4v2h-4v1h-2v2H9v4H7v-4H6v-2H4V9H0V7h4V6h2V4h1zM1 1h2v2H1zm12 0h2v2h-2zM1 13h2v2H1zm12 0h2v2h-2z','M7 6h2v1h1v2H9v1H7V9H6V7h1z'],
  guard: ['M7 1h2v1h3v1h3v7h-1v1h-1v1h-1v1h-2v1H9v1H7v-1H6v-1H4v-1H3v-1H2v-1H1V3h3V2h3z','M8 3v10h1v-1h1v-1h2V9h1V5h-2V4H9V3z'],
  heal: ['M5 1h6v4h4v6h-4v4H5v-4H1V5h4z','M7 3h2v4h4v2H9v4H7V9H3V7h4z'],
  heart: ['M2 2h4v1h1v1h2V3h1V2h4v1h1v1h1v5h-1v1h-1v1h-2v1h-1v1h-1v1H9v1H7v-1H6v-1H5v-1H4v-1H2v-1H1V9H0V4h1V3h1z','M2 4h3v1H3v2H2z'],
  aim: ['M7 0h2v2h3v1h1v1h1v3h2v2h-2v3h-1v1h-1v1H9v2H7v-2H4v-1H3v-1H2V9H0V7h2V4h1V3h1V2h3z','M5 4h6v1h1v6h-1v1H5v-1H4V5h1z','M7 6h2v1h1v2H9v1H7V9H6V7h1z']
};
function icon(name) {
  const paths = glyphs[name].map((d, i) => '<path d="' + d + '" fill="' + (i === 1 ? 'var(--shade, #24213c)' : 'currentColor') + '"/>');
  return '<svg class="icon icon-' + name + '" aria-hidden="true" shape-rendering="crispEdges" viewBox="0 0 16 16">' + paths.join("") + '</svg>';
}

function meter(value, max, type) {
  return '<span aria-hidden="true" class="meter ' + type + '"><i style="width:' + (value * 100 / max) + '%"></i></span>';
}
function targetPosition() {
  const button = $("enemies").querySelector('[aria-pressed="true"]');
  if (!button) return 70;
  const bounds = button.getBoundingClientRect();
  const arena = $("game").getBoundingClientRect();
  return (bounds.left - arena.left + bounds.width / 2) / arena.width * 100;
}
function shotInfo(hero, foe, kind) {
  if (hero.id === 2 && kind === "skill") {
    const lowest = living(allies).sort((a,b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
    return lowest.name + " ＋" + Math.min(38, lowest.maxHp - lowest.hp) + "・解眠";
  }
  if (hero.id === 1 && trapReady && !trapTriggered && kind !== "basic") return "滑板擊倒 70・打斷重拳";
  const [power, tough] = kind === "basic" ? [24, 24] : kind === "ultimate" ? [77, 64] : [hero.id === 0 ? 52 : 41, 52];
  const plan = damagePlan(foe, hero.element, power, tough);
  let result = plan.dealt + " 傷害";
  if (plan.dealt === foe.hp) result += "・擊倒";
  else if (plan.breaks) result += "・擊破";
  else if (plan.reduction) result += "・削韌 " + plan.reduction;
  else if (plan.counter) result += "・反制";
  return result;
}
function enemyLabel(unit) {
  const guarded = protectedByMirrors(unit);
  const weak = unit.weak.map(e => '<span class="element ' + (e === actor?.element ? 'match' : '') + '">' + e + '</span>').join("");
  const condition = guarded ? "側鏡保護" : unit.broken ? "擊破中" : weak;
  return '<span class="plate"><span class="foe-name"><b>' + unit.name + '</b><span>' + unit.hp + '/' + unit.maxHp +
    '</span></span>' + meter(unit.hp, unit.maxHp, "life") + meter(unit.toughness, unit.maxToughness, "tough") +
    '<span class="weak">' + condition + '<span>韌 ' + unit.toughness + '</span></span></span>';
}

function enemyButton(unit) {
  const chosen = unit === target();
  const kind = unit.art ? "boss" : unit.kind;
  const protection = protectedByMirrors(unit);
  const tooltip = unit.art ? bossTraits[index][stage - 1] : minionIntent(unit);
  const warning = unit.charging || (unit.art === "giant" && trapReady);
  return '<button class="target ' + kind + (unit.broken ? ' broken' : '') + (warning ? ' danger' : '') +
    '" data-target="' + unit.id + '" title="' + tooltip + '" aria-pressed="' + chosen + '"' + (protection ? ' disabled' : '') + '>' +
    enemyLabel(unit) + '<span class="foe-art">' + sprite(unit) + '</span>' +
    (warning ? '<span class="warning">蓄力</span>' : '') + '</button>';
}

function renderParty(hero) {
  const active = actor === hero && mode === "player";
  const ready = hero.hp && hero.energy === 100 && ["player", "enemy"].includes(mode);
  const state = !hero.hp ? "倒下" : hero.sleepy ? "困倦" : hero.guarding ? "防禦" : hero.element;
  const detail = hero.id === 2 ? "全隊治療 32 並解除困倦" :
    (target() ? shotInfo(hero, target(), "ultimate") : "單體攻擊");
  const text = hero.ultimate + "　" + detail + "　（" + (hero.id + 1) + "）";
  return '<button class="member ' + (active ? 'active ' : '') + (ready ? 'ready ' : '') + (!hero.hp ? 'down' : '') +
    '" data-ultimate="' + hero.id + '" title="' + text + '" aria-label="' + hero.name + '，生命 ' + hero.hp + '，能量 ' + hero.energy + '，' +
    text + '"' + (ready ? '' : ' disabled') + '>' +
    '<span class="member-top"><span class="face">' + sprite(hero) + '</span><span><b>' + hero.name +
    '</b><small>' + state + '</small></span></span><span class="hp">' + icon('heart') + hero.hp + '<small>/' + hero.maxHp + '</small></span>' +
    meter(hero.hp, hero.maxHp, "green") + '<span class="energy-label"><kbd>' + (hero.id + 1) + '</kbd>' +
    (ready ? hero.ultimate : '能量 ' + hero.energy + '/100') + '</span>' + meter(hero.energy, 100, "energy") + '</button>';
}

function renderTimeline() {
  const lineup = order().flatMap(unit => [0, 1, 2].map(n => ({ unit, at: unit.at + n * 10000 / unit.speed })));
  lineup.sort((a,b) => a.at - b.at);
  $("timeline").innerHTML = lineup.slice(0, 6).map(({unit}) => '<li class="' + (unit.element ? "ally" : "enemy") +
    '" title="' + unit.name + '"><span class="face">' + sprite(unit) + '</span><span class="sr">' + unit.name + '</span></li>').join("");
}
function move(key, name, art, description, cost) {
  return '<span class="command-key"><kbd>' + key + '</kbd>' + (cost || '') + '</span>' +
    '<span class="move-name">' + icon(art) + '<b>' + name + '</b></span><small>' + description + '</small>';
}
function renderCommands() {
  const turn = mode === "player";
  const hero = turn ? actor : lastHero;
  const foe = target();
  $("actionLabel").textContent = turn ? hero.name + "的指令" : mode === "enemy" ? "敵方行動中" : "戰鬥指令";
  $("points").innerHTML = Array.from({length:5}, (_,i) => '<i class="' + (i < points ? "full" : "") + '"></i>').join("");
  $("points").setAttribute("aria-label", points + " / 5");
  const canTrap = hero.id === 1 && trapReady && !trapTriggered;
  const skillTip = hero.sleepy ? "困倦・普攻喚醒" : !points ? "戰技點不足" : foe && shotInfo(hero, foe, "skill");
  $("basic").innerHTML = move("Q", hero.basic, "basic", foe ? shotInfo(hero, foe, "basic") : "", "＋1");
  $("skill").innerHTML = move("E", canTrap ? "滑板陷阱" : hero.skill, hero.id === 2 ? "heal" : "skill", skillTip || "", "−1");
  $("skill").title = hero.skillHelp;
  $("guard").innerHTML = move("R", "防禦", "guard", "下次減傷 50%");
  $("basic").disabled = $("guard").disabled = !turn;
  $("skill").disabled = !turn || !points || hero.sleepy;
  const choice = $("interact");
  const second = $("brace");
  choice.disabled = false;
  const decisions = {
    detonation: ["爐心過載", "開閥減傷", "消耗 2 點・各受 31", "承受爆炸", "各受 55 傷害"],
    followup: ["弱點擊破", "聯手追擊", "追加 22 傷害", "整隊蓄能", "戰技點 ＋1・全隊能量 ＋15"],
    wake: ["從夢境醒來", "以劍撐起身", "解除全隊困倦"],
    farewell: ["最後一劍", "揮劍擊碎主鏡", "帶著回憶向前走"]
  };
  const slide = mode === "enemy" && trapReady && !trapTriggered && !actor.broken;
  const options = slide ? ["重拳即將落下", "放出滑板", "打斷重拳並擊倒巨神"] : decisions[mode];
  $("moves").hidden = !!options;
  $("decisions").hidden = !options;
  choice.hidden = !options;
  second.hidden = !options?.[3];
  if (!options) return;
  $("actionLabel").textContent = options[0];
  choice.innerHTML = move("F", options[1], "skill", options[2]);
  choice.disabled = mode === "detonation" && points < 2;
  if (options[3]) second.innerHTML = move("G", options[3], "guard", options[4]);
}


function intentText(foe) {
  if (mode === "followup") return "追擊收尾，或替全隊蓄能。";
  if (mode === "detonation") return "防禦可減輕爆炸傷害。";
  if (mode === "wake" || mode === "farewell") return "按 F 繼續";
  if (!foe) return "";
  if (foe.broken) return "已擊破・下次行動跳過，受傷 ＋12";
  if (foe.kind === "bomb" && foe.charging) return "即將引爆・全隊 25 傷害";
  if (foe.kind) return minionIntent(foe);
  if (foe.charging || trapReady) return preview(foe);
  if (foe.art === "mirror" && !protectedByMirrors(foe)) return lastMove === "skill" ? "模仿重斬・53 傷害" : "模仿短斬・31 傷害";
  return bossTraits[index][stage - 1];
}

function render() {
  $("game").dataset.mode = mode;
  $("speed").textContent = speed + "×";
  $("speed").setAttribute("aria-label", "行動速度 " + speed + " 倍");
  $("sound").innerHTML = icon(soundEnabled ? "sound" : "mute");
  $("sound").setAttribute("aria-pressed", soundEnabled);
  $("status").textContent = mode === "player" ? actor.name + "的回合" :
    mode === "enemy" ? actor.name + "行動" :
    ({ followup:"弱點擊破！", wake:"迷霧夢境", farewell:"最後一劍", detonation:"爐心過載！", won:"戰鬥勝利", lost:"隊伍倒下" }[mode] || "遭遇敵人");
  const hero = lastHero.hp ? lastHero : living(allies)[0] || lastHero;
  if ($("fighterArt").dataset.unit !== hero.name) {
    $("fighterArt").dataset.unit = hero.name;
    $("fighterArt").innerHTML = sprite(hero);
    $("fighter").setAttribute("aria-label", hero.name);
  }
  $("fighter").classList.toggle("defended", !!hero.guarding);
  const creatures = living(enemies);
  $("enemies").dataset.count = creatures.length;
  $("enemies").innerHTML = creatures.map(enemyButton).join("");
  renderTimeline();
  $("party").innerHTML = allies.map(renderParty).join("");
  renderCommands();
  $("log").textContent = message || (stage ? bossTraits[index][stage-1] : openers[index]);
  const foe = mode === "enemy" ? actor : target();
  $("intent").innerHTML = icon("aim") + '<span>' + (foe && ["player", "enemy"].includes(mode) ? '<b>' + foe.name + '</b>　' : '') + intentText(foe) + '</span>';
}
function guide() {
  return '<p><b>點選怪物，或按 ← → 切換目標。</b> 紅條是生命，白條是韌性。怪物頭上的金色屬性表示目前角色能削韌。</p>' +
    '<p>按 Q 普攻補 1 點戰技點。按 E 消耗 1 點使用戰技。按 R 防禦，下一次受傷減半。戰技點由三人共用，最多 5 點。</p>' +
    '<p>削完韌性會打斷蓄力，讓敵人跳過下一次行動。敵人仍存活時，按 F 追擊或 G 蓄能。蓄能可留下戰技點應付爐心自爆。</p>' +
    '<p>能量滿 100 時，點隊員或按 1、2、3 插入終結技。敵人即將出手時也能用。普攻和防禦可以解除自己的困倦。</p>' +
    heroes.map((h,i) => '<div class="guide-hero"><span class="face">' + sprite({...h,id:i}) + '</span><div><b>' + h.name + "・" + h.element + '</b><br>' + h.skillHelp + '。' + h.ultimate + (i === 2 ? '回復全隊 32 生命。' : '造成 77 傷害，命中弱點削韌 64。') + '</div></div>').join("");
}
function showMenu(page) {
  clearTimeout(wait);
  const title = {help:"戰鬥指南", pause:"暫停", history:"戰鬥紀錄", map:"七座原罪塔"}[page];
  $("menuTitle").textContent = title;
  let html;
  if (page === "map") {
    html = '<p>鼻寶已抵達三座塔。選擇已抵達的關卡可從該場開頭重玩。</p>' +
      chapters.map((chapter,i) => '<h3>' + chapter.title + '</h3>' + [waveTitles[0],encounters[i].enemy[0],chapter.enemy[0]].map((title,j) => {
        const id = i * 3 + j;
        const current = i === index && j === stage;
        return '<button data-level="' + id + '"' + (id > furthest ? ' disabled' : '') +
          '>' + title + '<small>' + (current ? '目前進度' : id > furthest ? '未抵達' : '重玩') + '</small></button>';
      }).join("")).join("");
  } else if (page === "help") html = guide();
  else if (page === "history") html = '<ol class="records">' + [...logEntries].reverse().map(t => '<li>' + t + '</li>').join("") + '</ol>';
  else html = '<p>' + chapters[index].title + '　／　' + waveTitles[stage] + '</p>' +
    '<button data-page="resume" class="gold">繼續戰鬥</button><button data-page="restart">重開本場</button>' +
    '<button data-page="map">選擇關卡</button><button data-page="help">戰鬥指南</button>';
  $("menuBody").innerHTML = html;
  if (!$("menu").open) $("menu").showModal();
  $("menu").scrollTop = 0;
}
function closeMenu() {
  $("menu").close();
  scheduleEnemy();
}
function selectTarget(id) {
  if (!["player", "enemy"].includes(mode)) return;
  const foe = enemies.find(e => e.id === id && e.hp && !protectedByMirrors(e));
  if (!foe || target() === foe) return;
  selected = id;
  gameAudio.play("select");
  render();
}

function alternate() {
  if (mode === "detonation") resolveDetonation(false);
  else if (mode === "followup") followUp("charge");
}

$("basic").onclick = () => action("basic");
$("skill").onclick = () => action("skill");
$("guard").onclick = () => action("guard");
$("interact").onclick = interact;
$("brace").onclick = alternate;
$("enemies").onclick = event => {
  const button = event.target.closest("[data-target]");
  if (button) selectTarget(Number(button.dataset.target));
};
$("party").onclick = event => {
  const button = event.target.closest("[data-ultimate]");
  if (button) ultimate(Number(button.dataset.ultimate));
};
$("advance").onclick = () => {
  $("story").close();
  gameAudio.play("story");
  nextScene();
};
$("story").addEventListener("cancel", event => event.preventDefault());
$("menu").addEventListener("cancel", event => { event.preventDefault(); closeMenu(); });
$("close").onclick = closeMenu;
for (const name of ["help", "pause", "history", "map"]) $(name).onclick = () => showMenu(name);
$("menuBody").onclick = event => {
  const button = event.target.closest("button");
  if (!button || button.disabled) return;
  const page = button.dataset.page;
  if (page === "resume") closeMenu();
  else if (page === "restart") {
    $("menu").close();
    start(index, stage);
  } else if (page) showMenu(page);
  else if (button.dataset.level !== undefined) {
    const level = Number(button.dataset.level);
    if (level > furthest) return;
    $("menu").close();
    start(Math.floor(level / 3), level % 3);
  }
};
$("speed").onclick = () => {
  speed = speed === 1 ? 2 : 1;
  saveProgress();
  scheduleEnemy();
  render();
};
$("sound").onclick = () => {
  soundEnabled = !soundEnabled;
  gameAudio.setEnabled(soundEnabled);
  if (soundEnabled) { gameAudio.unlock(); gameAudio.play("select"); }
  saveProgress();
  render();
};
document.addEventListener("pointerdown", () => gameAudio.unlock(), {capture:true});
document.addEventListener("visibilitychange", scheduleEnemy);
document.addEventListener("keydown", event => {
  if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
  gameAudio.unlock();
  const key = event.code;
  if (!$("welcome").hidden) {
    if (!$("howto").open && (key === "Enter" || key === "Space")) { event.preventDefault(); $("startAdventure").click(); }
    return;
  }
  if ($("menu").open || $("story").open || $("howto").open) return;
  if (key === "Escape") { event.preventDefault(); showMenu("pause"); }
  if (key === "KeyQ") action("basic");
  if (key === "KeyE") action("skill");
  if (key === "KeyR") action("guard");
  if (key === "KeyF") interact();
  if (key === "KeyG") alternate();
  if (/^Digit[123]$/.test(key)) ultimate(Number(key.slice(-1)) - 1);
  if ((key === "ArrowLeft" || key === "ArrowRight") && target()) {
    event.preventDefault();
    const choices = living(enemies).filter(e => !protectedByMirrors(e));
    const n = choices.indexOf(target()) + (key === "ArrowLeft" ? -1 : 1);
    selectTarget(choices[(n + choices.length) % choices.length].id);
  }
});
for (const el of document.querySelectorAll("[data-icon]")) el.innerHTML = icon(el.dataset.icon);
for (const name of [...arenas, "heroes-pixel", "bosses-pixel", "minions-pixel"]) {
  $("game").style.setProperty("--" + name, 'url("' + assetUrl(name) + '")');
}

function renderWelcome() {
  $("welcomeHeroes").innerHTML = heroes.map((hero, id) =>
    '<div class="hero-card"><span class="face">' + sprite({...hero, id}) + '</span><b>' + hero.name + '</b><small>' + hero.element + '</small></div>').join("");
  const level = Math.min(Math.max(furthest, 0), 8);
  $("welcomeProgress").textContent = furthest > 0
    ? "上次進度　" + chapters[Math.floor(level / 3)].title + "・" + waveTitles[level % 3]
    : "新的冒險，從傲慢之塔前庭開始。";
}

function renderHowto() {
  $("howtoParty").innerHTML = heroes.map((hero, id) => {
    const finisher = id === 2 ? "全隊回復 32 生命並解除困倦" : "單體 77 傷害，命中弱點削韌 64";
    return '<div class="howto-hero"><span class="face">' + sprite({...hero, id}) + '</span><div><b>' + hero.name + '・' + hero.element +
      '</b><small>普攻　' + hero.basic + '　／　戰技　' + hero.skill + '　／　終結技　' + hero.ultimate + '</small><p>' +
      hero.skillHelp + '。終結技' + finisher + '。</p></div></div>';
  }).join("");
}

$("startAdventure").onclick = () => {
  const welcome = $("welcome");
  if (welcome.classList.contains("leaving")) return;
  gameAudio.unlock();
  gameAudio.play("story");
  welcome.classList.add("leaving");
  setTimeout(() => {
    welcome.hidden = true;
    welcome.classList.remove("leaving");
    beginGame();
  }, 460);
};
$("howtoBtn").onclick = () => {
  gameAudio.unlock();
  gameAudio.play("select");
  renderHowto();
  if (!$("howto").open) $("howto").showModal();
};
$("howtoClose").onclick = () => $("howto").close();
$("howtoDone").onclick = () => $("howto").close();
$("howto").addEventListener("cancel", event => { event.preventDefault(); $("howto").close(); });

loadGame();
renderWelcome();

