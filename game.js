"use strict";

const heroes = [
  { name: "鼻寶", element: "曙光", hp: 130, speed: 115, basic: "破曉斬", skill: "破甲連斬", skillHelp: "攻擊單體，大幅削減曙光弱點的韌性", ultimate: "破曉一閃" },
  { name: "小絮", element: "疾風", hp: 105, speed: 100, basic: "踏風擊", skill: "滑板衝撞", skillHelp: "攻擊單體並推遲行動。巨神蓄力時可打斷", ultimate: "逆風迴旋" },
  { name: "阿灶", element: "暖焰", hp: 115, speed: 90, basic: "爐火彈", skill: "留你一碗", skillHelp: "治療生命最低的隊友 38 點，解除全隊困倦", ultimate: "趁熱開飯" }
];
const arenas = ["skygate", "moonlake", "glasshall"];

const chapters = [
  { title: "傲慢之塔", art: "giant", tint: "#ac6e38", intro: "巨神俯視著鼻寶。『我何須低頭看你？』\n小絮把滑板踢到柱旁。『先看看他落在哪裡。』",
    enemy: ["傲空巨神", 485, 120, 115, ["曙光", "疾風"]],
    victory: "巨神一腳踩空。鼻寶踩上他的手臂，一劍刺中胸甲接縫。\n『站得越高，跌得越痛！這就叫——謙遜！』" },
  { title: "懶惰之迷霧夢境", art: "dream", tint: "#456d90", intro: "草地、沙發，還有浮在空中的洋洋片。\n夢魘之主說：『睡吧。等你醒來，世界就得救了。』",
    enemy: ["夢魘之主", 475, 110, 123, ["疾風", "暖焰"]],
    victory: "鼻寶沿著劍劈出的石磚追上夢魘。霧散了，循環的鳥叫也停了。\n『我答應過大家，今晚要回去吃飯。』" },
  { title: "迷戀之鏡像大廳", art: "mirror", tint: "#734472", intro: "最想念的家人替鼻寶拉開椅子。\n『我一直替你留著位子。把劍放下吧。』\n真理之鏡照出她身後的裂縫。",
    enemy: ["幻心魅影", 460, 118, 120, ["曙光", "暖焰"]],
    victory: "劍光穿過幻影，主鏡碎成金色光點。塔頂的結界開始崩解。" }
];
const encounters = [
  { art: "factory", enemy: ["煙爐監工", 340, 106, 112, ["疾風", "暖焰"]],
    intro: "煙爐監工封住升降台。爐壓升高時，石板底下傳來震動。\n趁爐心扣上前擊破韌性，否則全隊都會被灼傷。", victory: "爐壓歸零。升降台往金廳升去。" },
  { art: "hound", enemy: ["霧爪雙首獸", 370, 110, 124, ["曙光", "暖焰"]],
    intro: "兩顆頭盯著同一個人，四隻眼睛亮起。\n被盯上的隊友可以防禦，或讓隊友搶在雙咬前擊破牠。", victory: "雙首獸縮回霧裡，露出通往夢境的門。" },
  { art: "shadow", enemy: ["紫鎧鏡衛", 390, 106, 118, ["疾風", "曙光"]],
    intro: "紫鎧鏡衛把斧刃轉向鏡面，盔甲倒影換了顏色。\n每次從擊破中恢復，它都會切換弱點。留意它蓄力時的重劈。", victory: "鏡衛跪倒，身後的鏡面映出一張舊餐桌。" }
];
const minionWaves = [
  [["灰磚哨兵", 72, 42, 92, ["曙光"]], ["火星罐怪", 63, 39, 104, ["疾風", "暖焰"]]],
  [["迷霧蛾・霜", 62, 40, 108, ["暖焰"]], ["夢苔醫僕", 72, 42, 94, ["曙光", "疾風"]], ["迷霧蛾・暮", 62, 40, 102, ["疾風"]]],
  [["碎鏡蜥", 79, 47, 104, ["曙光", "暖焰"]], ["映火罐怪", 72, 44, 105, ["疾風"]], ["鏡塵醫僕", 69, 40, 95, ["暖焰"]]]
];
const minionKinds = [["guard", "bomb"], ["moth", "medic", "moth"], ["guard", "bomb", "medic"]];
const bossTraits = [
  ["爐心自爆｜倒下後全隊承受 55 傷害，可花 2 戰技點開閥減傷", "落拳震波｜重拳命中時波及其他隊友，滑板只能用一次"],
  ["雙首連咬｜防禦只擋第一口，擊破才能完整中斷", "食夢｜群體催眠命中時，會吸取困倦隊友的夢境回血"],
  ["鏡盾反制｜未擊破時，打錯屬性會讓鏡衛提早行動", "回光返照｜半血重組一面殘鏡，主體再度獲得護盾"]
];

const $ = id => document.getElementById(id);
const imageUrls = new Map();
function assetUrl(name) {
  const embedded = globalThis.embeddedGameArt?.[name];
  if (!embedded) return "assets/" + name + ".png";
  if (!imageUrls.has(name)) {
    // Large data URLs exceed browser limits for CSS custom-property values.
    // A short object URL keeps the offline image bytes outside the stylesheet.
    const base64 = embedded.slice(embedded.indexOf(",") + 1);
    const decoded = atob(base64);
    const bytes = new Uint8Array(decoded.length);
    for (let i = 0; i < decoded.length; i++) bytes[i] = decoded.charCodeAt(i);
    imageUrls.set(name, URL.createObjectURL(new Blob([bytes], {type: "image/png"})));
  }
  return imageUrls.get(name);
}
let index, stage, allies, enemies, selected, actor, points, mode, message, wait, nextScene;
let battleTime, trapReady, trapTriggered, woke, turns, lastMove;
let afterBreak, pendingBreak, lastHero;
let logEntries = [];
let speed = 1;
let soundEnabled = true;
let furthest = 0;
let resumeAt = 0;
let attackCount = 0;
const waveTitles = ["前庭守衛", "守門首領", "塔頂決戰"];
const openers = [
  "小絮指向冒煙的銅罐。「鼻寶，先收拾那根快燒完的引線！」",
  "一陣甜味飄來，阿灶打了個哈欠。「兩隻蛾，一隻在偷補血的傢伙。來得正好。」",
  "「那隻醫僕在找傷員。」小絮放低聲音。「先拆誰，你說了算。」"
];

function saveProgress() {
  try {
    localStorage.setItem("bibo.towers.v2", JSON.stringify({ at: Math.max(index * 3 + stage, furthest), furthest, speed, soundEnabled }));
  } catch { /* Some local-file browsers disable storage. Keep the current session playable. */ }
}

function loadGame() {
  let saved;
  try { saved = JSON.parse(localStorage.getItem("bibo.towers.v2")); } catch { saved = null; }
  const valid = n => Number.isInteger(n) && n >= 0 && n < 9;
  const at = valid(saved?.at) ? saved.at : 0;
  furthest = valid(saved?.furthest) ? Math.max(at, saved.furthest) : at;
  speed = saved?.speed === 2 ? 2 : 1;
  soundEnabled = saved?.soundEnabled !== false;
  gameAudio.setEnabled(soundEnabled);
  resumeAt = at;
  track("welcome_shown", { level: at, furthest, speed, sound: soundEnabled });
}

// Called from the welcome screen; the battle only starts once the player enters.
function beginGame() {
  start(Math.floor(resumeAt / 3), resumeAt % 3);
  track("session_start", { level: resumeAt, furthest, speed, sound: soundEnabled });
}

function record(line) {
  if (!line) return;
  message = line;
  logEntries.push(line);
  if (logEntries.length > 60) logEntries.shift();
}

function track(name, data) {
  if (typeof clientLog !== "undefined") clientLog.event(name, data);
}

function enemy([name, hp, toughness, speed, weak], id) {
  return { id, name, hp, maxHp: hp, toughness, maxToughness: toughness, speed, weak, at: 10000 / speed, broken: false };
}

function scene(label, title, dialogue, cta, callback) {
  clearTimeout(wait);
  $("storyArt").innerHTML = mode === "intro" && stage ? sprite(enemies[0]) : sprite(allies[0]);
  $("storyLabel").textContent = label;
  $("title").textContent = title;
  $("dialogue").textContent = dialogue;
  $("advance").textContent = cta;
  nextScene = callback;
  if (!$("story").open) $("story").showModal();
}

function start(chapter, encounter = 0) {
  clearTimeout(wait);
  if (mode) {
    const wipe = $("wipe");
    wipe.classList.remove("run");
    void wipe.offsetWidth;
    wipe.classList.add("run");
  }
  $("finisher").classList.remove("cast");
  $("impact").classList.remove("pop");
  $("combatFlash").classList.remove("pop");
  index = chapter;
  stage = encounter;
  furthest = Math.max(furthest, index * 3 + stage);
  saveProgress();
  afterBreak = pendingBreak = null;
  attackCount = 0;
  logEntries = [];
  points = 3;
  battleTime = 0;
  turns = 0;
  lastMove = "basic";
  trapReady = null;
  trapTriggered = false;
  woke = false;
  actor = null;
  allies = heroes.map((hero, id) => ({...hero, id, maxHp: hero.hp, energy: stage === 0 ? 45 : 22, at: 10000 / hero.speed, sleepy: false }));
  lastHero = allies[0];
  const chapterData = chapters[index];
  const encounterData = stage === 1 ? encounters[index] : chapterData;
  enemies = stage === 0
    ? minionWaves[index].map((spec, id) => ({...enemy(spec, id), kind: minionKinds[index][id]}))
    : [{...enemy(encounterData.enemy, 0), art: encounterData.art}];
  if (stage === 2 && index === 2) {
    enemies.push({...enemy(["左側鏡", 90, 48, 76, ["疾風"]], 1), kind: "mirror"});
    enemies.push({...enemy(["右側鏡", 90, 48, 73, ["曙光", "暖焰"]], 2), kind: "mirror"});
  }
  selected = stage === 2 && index === 2 ? 1 : 0;
  mode = "intro";
  message = "";
  $("chapter").textContent = chapterData.title;
  $("wave").textContent = "第" + ["五", "六", "七"][index] + "塔　／　" + waveTitles[stage] + "　" + (stage + 1) + " / 3";
  $("game").dataset.tower = index;
  track("battle_start", { level: index * 3 + stage, tower: index + 1, stage: stage + 1, wave: waveTitles[stage], foes: enemies.map(unit => unit.name).join("、") });
  if (!stage) {
    record(openers[index]);
    advance();
    return;
  }
  render();
  scene(chapterData.title + "　／　" + waveTitles[stage], enemies[0].name, encounterData.intro + "\n\n" + bossTraits[index][stage - 1], "迎戰", advance);
}

function living(list) { return list.filter(unit => unit.hp > 0); }

function order() {
  return [...living(allies), ...living(enemies)].sort((a, b) => a.at - b.at);
}

function target() {
  const choices = living(enemies).filter(unit => !protectedByMirrors(unit));
  return choices.find(unit => unit.id === selected) || choices[0];
}

function advance() {
  clearTimeout(wait);
  actor = order()[0];
  battleTime = actor.at;
  if (actor.element) {
    mode = "player";
    lastHero = actor;
  } else {
    mode = "enemy";
    scheduleEnemy();
  }
  render();
}

function scheduleEnemy() {
  clearTimeout(wait);
  if (mode !== "enemy" || $("menu").open || document.hidden) return;
  const urgent = actor.charging || trapReady || living(allies).some(hero => hero.energy >= 100);
  const delay = urgent ? 2400 : actor.broken ? 450 : 900;
  wait = setTimeout(enemyTurn, urgent ? Math.max(1500, delay / speed) : delay / speed);
  $("game").style.setProperty("--turn-time", (urgent ? Math.max(1500, delay / speed) : delay / speed) + "ms");
}

function completeTurn(active) {
  active.at = Math.max(active.at, battleTime) + 10000 / active.speed;
  advance();
}

function popup(text, location) {
  const impact = $("impact");
  const flash = $("combatFlash");
  impact.textContent = text;
  const effect = text.includes("爐心") ? "blast" : text.includes("擊破") || text.includes("擊倒") ? "break" :
    text.includes("治療") ? "heal" : "hit";
  impact.dataset.effect = effect;
  flash.dataset.effect = effect;
  const left = location === "ally" || (!location && (effect === "heal" || mode === "enemy" && effect === "hit"));
  impact.style.left = left ? "27%" : (targetPosition() + "%");
  flash.style.setProperty("--effect-x", impact.style.left);
  if (effect === "break") gameAudio.play("break");
  if (effect === "blast") gameAudio.play("blast");
  if (left && effect === "hit") gameAudio.play("hurt");
  impact.classList.remove("pop");
  flash.classList.remove("pop");
  void impact.offsetWidth;
  impact.classList.add("pop");
  flash.classList.add("pop");
}

function showFinisher(hero) {
  const banner = $("finisher");
  $("finisherArt").innerHTML = sprite(hero);
  $("finisherName").textContent = hero.ultimate;
  banner.classList.remove("cast");
  void banner.offsetWidth;
  banner.classList.add("cast");
}

function protectedByMirrors(unit) {
  return stage === 2 && index === 2 && unit.id === 0 && living(enemies).length > 1;
}

// Previews and actual hits use the same armour, weak-point and overkill rules.
function damagePlan(unit, element, damage, toughness) {
  const weak = unit.weak.includes(element);
  const armor = !unit.broken && (unit.kind === "guard" || (stage === 1 && index === 0));
  const counter = stage === 1 && index === 2 && !weak && !unit.broken;
  const amount = Math.floor(damage * (armor && !weak ? .52 : 1)) + (unit.broken ? 12 : 0);
  const floor = stage === 2 && index === 0 && !unit.id && !trapTriggered ? 1 : 0;
  const reduction = weak && !unit.broken ? Math.min(unit.toughness, toughness) : 0;
  const breaks = reduction > 0 && reduction === unit.toughness && unit.hp > amount;
  const dealt = Math.min(unit.hp - floor, amount + (breaks ? 18 : 0));
  return { dealt, reduction, breaks, counter, floor };
}

function strike(unit, element, damage, toughness) {
  if (protectedByMirrors(unit)) return unit.name + "受到側鏡保護";
  const plan = damagePlan(unit, element, damage, toughness);
  unit.hp -= plan.dealt;
  unit.toughness -= plan.reduction;
  if (plan.counter) unit.at = Math.max(battleTime, unit.at - 16);
  if (plan.breaks) {
    unit.broken = true;
    unit.charging = null;
    if (stage === 2 && index === 0 && trapTriggered) trapReady = null;
    unit.at += unit.art ? 21 : 32;
    if (unit.hp > plan.floor) pendingBreak = unit;
  }
  popup((plan.breaks ? "擊破！ " : "") + "−" + plan.dealt, "enemy");
  const extra = plan.breaks ? "，弱點擊破" : plan.counter && unit.hp ? "，鏡衛提早行動" : "";
  return unit.name + "受到 " + plan.dealt + " 點傷害" + extra;
}

function heal(unit, amount) {
  unit.hp = Math.min(unit.maxHp, unit.hp + amount);
  unit.sleepy = false;
}

function action(kind) {
  if (mode !== "player" || (kind === "skill" && (!points || actor.sleepy))) return;
  const active = actor;
  const foe = target();
  attackCount++;
  gameAudio.play(kind === "basic" ? "attack" : kind === "skill" && actor.id === 2 ? "heal" : kind);
  lastMove = kind;
  if (kind === "guard") {
    active.guarding = true;
    active.sleepy = false;
    active.energy = Math.min(100, active.energy + 14);
    message = active.name + "架起防禦。下一次受到的傷害減半。";
  } else if (kind === "basic") {
    points = Math.min(5, points + 1);
    active.energy = Math.min(100, active.energy + 24);
    active.sleepy = false;
    message = active.name + "使用" + active.basic + "。" + strike(foe, active.element, 24, 24) + "。";
  } else {
    points--;
    active.energy = Math.min(100, active.energy + 34);
    if (active.id === 2) {
      const lowest = living(allies).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
      const amount = Math.min(38, lowest.maxHp - lowest.hp);
      heal(lowest, amount);
      allies.forEach(unit => { unit.sleepy = false; });
      popup("治療 ＋" + amount);
      message = "阿灶熱了碗飯。" + lowest.name + "恢復 " + amount + " 點生命，全隊解除困倦。";
    } else if (stage === 2 && index === 0 && active.id === 1 && trapReady && !trapTriggered) {
      trap();
    } else {
      message = active.name + "使用" + active.skill + "。" + strike(foe, active.element, active.id === 0 ? 52 : 41, 52) + "。";
      if (active.id === 1 && !protectedByMirrors(foe)) foe.at += 15;
    }
  }
  resolveAction(active);
}

function ultimate(id) {
  if (!["player", "enemy"].includes(mode)) return;
  const hero = allies[id];
  if (!hero?.hp || hero.energy < 100) return;
  clearTimeout(wait);
  gameAudio.play("ultimate");
  showFinisher(hero);
  hero.energy = 0;
  hero.sleepy = false;
  const foe = target();
  if (id === 2) {
    living(allies).forEach(unit => heal(unit, 32));
    popup("全隊治療");
    message = "阿灶插入終結技「趁熱開飯」。全隊恢復生命並解除困倦。";
  } else if (stage === 2 && index === 0 && id === 1 && trapReady && !trapTriggered) {
    trap();
  } else {
    message = hero.name + "插入終結技「" + hero.ultimate + "」。" + strike(foe, hero.element, 77, 64) + "。";
  }
  resolveAction(null);
}

function resolveAction(completed) {
  record(message);
  if (pendingBreak) {
    clearTimeout(wait);
    afterBreak = { unit: pendingBreak, completed, previous: mode };
    pendingBreak = null;
    mode = "followup";
    render();
    return;
  }
  resumeTurn(completed);
}

function resumeTurn(completed) {
  if (checkProgress(completed)) return;
  if (completed) completeTurn(completed);
  else if (mode === "enemy" && (!actor.hp || actor.broken)) advance();
  else {
    scheduleEnemy();
    render();
  }
}

function followUp(choice) {
  if (mode !== "followup" || !afterBreak) return;
  const { unit, completed, previous } = afterBreak;
  afterBreak = null;
  mode = previous;
  if (choice === "strike") {
    const floor = stage === 2 && index === 0 && !trapTriggered ? 1 : 0;
    const damage = Math.min(22, unit.hp - floor);
    unit.hp -= damage;
    record("聯手追擊！" + unit.name + "再受 " + damage + " 點傷害。");
    popup("追擊 −" + damage, "enemy");
    gameAudio.play("attack");
  } else {
    const gained = points < 5;
    points = Math.min(5, points + 1);
    for (const hero of living(allies)) hero.energy = Math.min(100, hero.energy + 15);
    record("整隊蓄能！存活隊員各獲得 15 能量。" + (gained ? "戰技點 ＋1。" : ""));
    gameAudio.play("ready");
    popup("能量 ＋15", "ally");
  }
  resumeTurn(completed);
}

function preview(unit) {
  if (stage === 0) return minionIntent(unit);
  if (stage === 1) {
    if (!unit.charging) return unit.name + "即將行動。留意蓄力。";
    if (index === 0) return "爐壓已滿｜全隊灼傷。用擊破取消噴發。";
    const attack = index === 1 ? "雙首連咬" : "重擊";
    return attack + "鎖定" + unit.charging.name + "｜可用擊破中斷。";
  }
  if (index === 0) return trapReady ? "巨神瞄準" + trapReady.name + "，即將落下重拳。" : "巨神即將俯衝。";
  if (index === 1) return unit.charging ? "夢魘即將催眠全隊。用擊破打斷，或備好阿灶的終結技。" : "夢魘之主的黑爪即將穿出迷霧。";
  if (unit.id) return unit.name + "即將發出交叉斬擊。";
  return lastMove === "skill" ? "幻心魅影模仿了戰技，即將發動重斬。" : "幻心魅影即將發動短斬。";
}

function minionIntent(unit) {
  return {
    guard: "裝甲｜未擊破時，非弱點攻擊傷害約減半",
    moth: "睡粉｜命中使目標困倦",
    bomb: unit.charging ? "即將爆炸｜全隊受傷，可擊破打斷" : "蓄爆｜準備攻擊全隊",
    medic: "治療｜替受傷的怪物回復生命",
    mirror: "側鏡｜維持主鏡護盾"
  }[unit.kind];
}

function trap() {
  const giant = enemies[0];
  giant.hp = Math.max(0, giant.hp - 70);
  giant.broken = true;
  giant.toughness = 0;
  giant.at += 32;
  trapReady = null;
  trapTriggered = true;
  popup("滑板擊倒！", "enemy");
  message = "小絮把滑板送進落點。巨神踩空，胸甲裂開。";
}

function interact() {
  if (mode === "followup") {
    followUp("strike");
  } else if (mode === "detonation") {
    if (points >= 2) resolveDetonation(true);
  } else if (mode === "wake") {
    woke = true;
    allies.forEach(unit => { unit.sleepy = false; });
    record("鼻寶以劍撐起身，刺破草地。阿灶喊：「晚了也要回來。」");
    advance();
  } else if (mode === "farewell") {
    popup("主鏡破裂");
    win();
  } else if (mode === "enemy" && stage === 2 && index === 0 && !actor.id && trapReady && !trapTriggered) {
    clearTimeout(wait);
    trap();
    record(message);
    if (!checkProgress()) advance();
  }
}

function resolveDetonation(vented) {
  if (mode !== "detonation" || (vented && points < 2)) return;
  if (vented) points -= 2;
  const furnace = enemies[0];
  damageParty(furnace, living(allies), vented ? 31 : 55, "的爐心炸裂");
  popup("爐心大爆炸");
  if (!living(allies).length) {
    lose("爐心爆炸擊倒全隊。收尾前可以先治療、防禦，或留下兩點戰技點開排氣閥。");
    return;
  }
  const report = message;
  win(report + "\n" + (vented ? "小絮拉開排氣閥，蒸氣沿管線竄走。" : "硝煙散去，還站著的隊友打開了升降台。"));
}

function hit(victim, damage) {
  const amount = Math.min(victim.hp, victim.guarding ? Math.ceil(damage / 2) : damage);
  victim.guarding = false;
  victim.hp -= amount;
  victim.energy = Math.min(100, victim.energy + 13);
  return amount;
}

function damageOne(unit, victim, damage) {
  const amount = hit(victim, damage);
  message = unit.name + "擊中" + victim.name + "，造成 " + amount + " 點傷害。" + (victim.sleepy && victim.hp ? "陷入困倦。" : "");
  popup("−" + amount);
}

function damageParty(unit, party, damage, move) {
  const results = party.map(hero => hero.name + " −" + hit(hero, damage));
  message = unit.name + move + "。" + results.join("、") + "。";
  popup("全體受傷");
}

function enemyMove(unit) {
  unit.moves = (unit.moves || 0) + 1;
  const party = living(allies);
  const next = party[(unit.id + unit.moves) % party.length];
  if (stage === 0) {
    if (unit.kind === "medic") {
      const wounded = living(enemies).filter(foe => foe.hp < foe.maxHp - 10)
        .sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
      if (wounded) {
        const amount = Math.min(23, wounded.maxHp - wounded.hp);
        wounded.hp += amount;
        message = unit.name + "替" + wounded.name + "回復 " + amount + " 點生命。";
        return;
      }
    }
    if (unit.kind === "bomb") {
      if (unit.charging) {
        unit.charging = null;
        damageParty(unit, party, 25, "引爆火星");
      } else {
        unit.charging = next;
        message = unit.name + "開始蓄爆。";
      }
      return;
    }
    if (unit.kind === "moth") next.sleepy = true;
    damageOne(unit, next, 21);
    return;
  }
  if (stage === 1) {
    if (unit.charging) {
      const marked = unit.charging.hp ? unit.charging : next;
      unit.charging = null;
      if (index === 0) damageParty(unit, party, 39, "噴出過熱蒸氣");
      else if (index === 1) {
        const first = hit(marked, 55);
        const second = marked.hp ? hit(marked, 16) : 0;
        message = unit.name + "連咬" + marked.name + "，造成 " + first + (second ? " ＋ " + second : "") + " 點傷害。";
        popup("−" + (first + second));
      } else damageOne(unit, marked, 63);
    } else if (unit.moves % 3 !== 0) {
      unit.charging = next;
      message = index === 0 ? "煙爐監工扣住爐心，下一次行動將灼傷全隊。" : unit.name + "鎖定" + next.name + "，下一次行動將使出重擊。";
    } else damageOne(unit, next, 32);
    return;
  }
  if (unit.id) {
    damageOne(unit, next, 21);
    return;
  }
  turns++;
  if (index === 0) {
    if (trapReady) {
      const victim = trapReady.hp ? trapReady : next;
      damageOne(unit, victim, 69);
      const ripple = party.filter(hero => hero !== victim).map(hero => hero.name + " −" + hit(hero, 12));
      if (ripple.length) message += " 震波波及" + ripple.join("、") + "。";
      trapReady = null;
    } else if (turns % 2 === 1) {
      trapReady = next;
      message = "巨神抬起拳頭，準備砸向" + next.name + "。" +
        (trapTriggered ? "滑板已用過。用擊破打斷，或讓被瞄準的隊友防禦。" : "小絮可以在落拳前送出滑板。");
    } else damageOne(unit, next, 42);
  } else if (index === 1) {
    if (unit.charging) {
      unit.charging = null;
      party.forEach(hero => { hero.sleepy = true; });
      damageParty(unit, party, 31, "以夢霧催眠");
      const recovered = Math.min(unit.maxHp - unit.hp, 10 * living(allies).filter(hero => hero.sleepy).length);
      unit.hp += recovered;
      if (recovered) message += " 夢魘之主吸取夢境，回復 " + recovered + " 點生命。";
    } else if (woke && turns % 2 === 0) {
      unit.charging = next;
      message = "夢魘之主凝聚黑霧，準備催眠全隊。";
    } else {
      if (turns % 2 === 0) next.sleepy = true;
      damageOne(unit, next, 38);
    }
  } else damageOne(unit, next, lastMove === "skill" ? 53 : 31);
}

function enemyTurn() {
  if (mode !== "enemy" || $("menu").open) return;
  const unit = actor;
  if (unit.broken) {
    unit.broken = false;
    unit.toughness = unit.maxToughness;
    unit.charging = null;
    message = unit.name + "因弱點擊破跳過行動。";
    if (stage === 1 && index === 2) {
      unit.weak = unit.weak.includes("暖焰") ? ["疾風", "曙光"] : ["疾風", "暖焰"];
      message += " 新弱點 " + unit.weak.join("、") + "。";
    }
    record(message);
    completeTurn(unit);
    return;
  }
  enemyMove(unit);
  record(message);
  if (!living(allies).length) {
    lose("用普攻補戰技點。弱點擊破可以取消大招，被點名的隊友也能用防禦減傷。");
    return;
  }
  completeTurn(unit);
}

function lose(reason) {
  clearTimeout(wait);
  mode = "lost";
  track("battle_lose", { level: index * 3 + stage, tower: index + 1, stage: stage + 1 });
  gameAudio.play("lose");
  render();
  scene("戰鬥失敗", "隊伍倒下了", reason, "重試本場", () => start(index, stage));
}

function checkProgress(completedAction) {
  if (stage === 1 && index === 0 && !enemies[0].hp) {
    clearTimeout(wait);
    mode = "detonation";
    message = "煙爐監工倒下，爐心即將爆炸！全隊各受 55 傷害。消耗 2 戰技點可將傷害降至 31，原本的防禦也有效。";
    popup("爐心過載");
    track("battle_phase", { level: index * 3 + stage, phase: "detonation" });
    render();
    return true;
  }
  if (stage === 2 && index === 0 && !trapTriggered && !trapReady && enemies[0].hp <= 95) {
    trapReady = living(allies)[0];
    message += " 巨神準備落下重拳。留意滑板打斷的時機。";
  }
  if (stage === 2 && index === 1 && !woke && enemies[0].hp <= 237) {
    mode = "wake";
    if (!enemies[0].hp) enemies[0].hp = 1;
    clearTimeout(wait);
    if (completedAction) completedAction.at += 10000 / completedAction.speed;
    message = "鼻寶快睡著了。霧裡傳來一句話：『我們把你那碗留著。』";
    track("battle_phase", { level: index * 3 + stage, phase: "wake" });
    render();
    return true;
  }
  const boss = enemies[0];
  if (stage === 2 && index === 2 && boss.hp && boss.hp <= boss.maxHp / 2 && !boss.rebuilt) {
    boss.rebuilt = true;
    const remnant = {...enemy(["回光殘鏡", 65, 43, 87, ["疾風", "暖焰"]], 3), kind: "mirror"};
    remnant.at += battleTime;
    enemies.push(remnant);
    selected = remnant.id;
    message += " 幻心魅影重組了回光殘鏡，主鏡再度獲得護盾。";
    track("battle_phase", { level: index * 3 + stage, phase: "remnant" });
  }
  if (living(enemies).length) return false;
  if (stage === 2 && index === 2) {
    mode = "farewell";
    clearTimeout(wait);
    message = "鼻寶走到主鏡前。『我那天還沒跟你說，那碗湯很好喝。』";
    track("battle_phase", { level: index * 3 + stage, phase: "farewell" });
    render();
  } else win();
  return true;
}

function win(extra = "") {
  clearTimeout(wait);
  mode = "won";
  track("battle_win", { level: index * 3 + stage, tower: index + 1, stage: stage + 1, actions: attackCount });
  if (stage === 2) track("tower_clear", { tower: index + 1, title: chapters[index].title });
  gameAudio.play("win");
  render();
  if (stage < 2) {
    const victory = stage === 0 ? "小怪散去，前方的守門怪物走了出來。" : encounters[index].victory;
    scene("戰鬥勝利　／　" + attackCount + " 次行動", stage === 0 ? "前路打通" : "擊敗" + enemies[0].name, extra ? extra + "\n" + victory : victory, "前往下一場", () => start(index, stage + 1));
    return;
  }
  scene("戰鬥結束", chapters[index].title, chapters[index].victory, index < 2 ? "前往下一座塔" : "登上塔頂", () => {
    if (index < 2) start(index + 1);
    else {
      track("game_clear", { actions: attackCount });
      scene("塔頂", "三道光", "三座塔的光在山谷上空匯聚。鼻寶握緊破曉之劍。", "把劍插入塔頂", () => {
        scene("終章", "回家吃飯", "三道光展開成守護山谷的結界。\n『傲慢、懶惰、迷戀，全都打完了！今天晚餐吃大餐！』\n『你看看天色！再晚一點就吃早飯了！』\n鼻寶踩上滑板差點跌倒，最後夾著它走向那扇還亮著燈的窗。", "從傲慢之塔重玩", () => start(0));
      });
    }
  });
}

