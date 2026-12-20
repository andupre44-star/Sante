// Suivi santé — interface framboise & aubergine
// Les données viennent de data.json (voir README). Aucune donnée personnelle
// n'est codée en dur ici : remplace data.json par tes vraies données.

const $ = (id) => document.getElementById(id);
let DATA = null;

const TABS = {
  sommeil: {
    title: "Sommeil", kicker: "SANTÉ · SOMMEIL", listTitle: "Dernières nuits",
    render(d) {
      const n = d.sommeil.nuits[0];
      return {
        subtitle: `Nuit du ${n.date}`,
        heroLabel: "Score de sommeil", heroValue: n.score, heroUnit: " /100",
        progress: n.score,
        heroLeft: `${n.duree} de sommeil`, heroRight: `${n.coucher} → ${n.reveil}`,
        heroNote: `Profond ${n.profond} · Paradoxal ${n.paradoxal} · Léger ${n.leger} · Éveil ${n.eveil}`,
        stat1: ["Efficacité", n.efficacite, `${n.reveils} réveils`],
        stat2: ["Temps au lit", n.auLit, `dont ${n.duree} endormie`],
        chart: d.sommeil.nuits.slice(0, 14).reverse().map(x => ({ v: x.score, day: x.jour })),
        list: d.sommeil.nuits.slice(0, 7).map(x => ({
          main: `Nuit du ${x.date}`, sub: `${x.coucher} → ${x.reveil} · ${x.duree}`,
          value: `${x.score}/100`,
          detail: [["Score", x.score + "/100"], ["Coucher", x.coucher], ["Réveil", x.reveil],
            ["Temps endormie", x.duree], ["Temps au lit", x.auLit], ["Sommeil profond", x.profond],
            ["Sommeil paradoxal", x.paradoxal], ["Sommeil léger", x.leger], ["Éveil nocturne", x.eveil],
            ["Réveils", x.reveils], ["Efficacité", x.efficacite]]
        }))
      };
    }
  },
  salle: {
    title: "Salle", kicker: "SANTÉ · SALLE", listTitle: "Dernières séances",
    render(d) {
      const s = d.salle;
      return {
        subtitle: "Séances de sport en salle",
        heroLabel: "Minutes d'exercice cette semaine", heroValue: s.minutesSemaine, heroUnit: " min",
        progress: Math.min(100, s.minutesSemaine / s.objectifSemaine * 100),
        heroLeft: `${s.seancesSemaine} séances`, heroRight: `Objectif ${s.objectifSemaine} min`,
        heroNote: s.note,
        stat1: ["Séances (30 j)", s.seances30j, "toutes activités salle"],
        stat2: ["Durée moyenne", s.dureeMoyenne, "par séance"],
        chart: s.parJour.map(x => ({ v: x.minutes, day: x.jour })),
        list: s.seances.map(x => ({
          main: x.type, sub: `${x.date} · ${x.duree}`, value: x.calories,
          detail: [["Activité", x.type], ["Date", x.date], ["Durée", x.duree], ["Calories", x.calories]]
        }))
      };
    }
  },
  cap: {
    title: "CAP", kicker: "SANTÉ · CAP", listTitle: "Dernières sorties",
    render(d) {
      const c = d.cap, last = c.sorties[0];
      return {
        subtitle: "Course à pied",
        heroLabel: "Dernière sortie", heroValue: last.distance, heroUnit: " km",
        progress: Math.min(100, last.distance / c.objectifKm * 100),
        heroLeft: last.duree, heroRight: `Allure ${last.allure}`,
        heroNote: `Sortie du ${last.date}. Objectif : ${c.objectifKm} km.`,
        stat1: ["Km (30 j)", c.km30j, `${c.sorties30j} sorties`],
        stat2: ["Meilleure allure", c.meilleureAllure, "sur les sorties récentes"],
        chart: c.sorties.slice(0, 10).reverse().map(x => ({ v: x.distance * 10, day: x.jour })),
        list: c.sorties.map(x => ({
          main: `Sortie du ${x.date}`, sub: `${x.duree} · allure ${x.allure}`,
          value: `${x.distance} km`,
          detail: [["Date", x.date], ["Distance", x.distance + " km"], ["Durée", x.duree], ["Allure moyenne", x.allure]]
        }))
      };
    }
  },
  marche: {
    title: "Marche", kicker: "SANTÉ · MARCHE", listTitle: "Derniers jours",
    render(d) {
      const m = d.marche, today = m.jours[0];
      return {
        subtitle: "Pas et distance au quotidien",
        heroLabel: "Pas aujourd'hui", heroValue: today.pas.toLocaleString("fr-FR"), heroUnit: " pas",
        progress: Math.min(100, today.pas / m.objectifPas * 100),
        heroLeft: `${today.distance} km`, heroRight: `Objectif ${m.objectifPas.toLocaleString("fr-FR")} pas`,
        heroNote: m.note,
        stat1: ["Moyenne (7 j)", m.moyenne7j.toLocaleString("fr-FR"), "pas par jour"],
        stat2: ["Record récent", m.record.toLocaleString("fr-FR"), "pas en une journée"],
        chart: m.jours.slice(0, 14).reverse().map(x => ({ v: x.pas / 100, day: x.jour })),
        list: m.jours.slice(0, 7).map(x => ({
          main: x.date, sub: `${x.distance} km`, value: `${x.pas.toLocaleString("fr-FR")} pas`,
          detail: [["Jour", x.date], ["Pas", x.pas.toLocaleString("fr-FR")], ["Distance", x.distance + " km"],
            ["Objectif", m.objectifPas.toLocaleString("fr-FR") + " pas"],
            ["Progression", Math.round(x.pas / m.objectifPas * 100) + " %"]]
        }))
      };
    }
  }
};

function show(tab) {
  const t = TABS[tab], v = t.render(DATA);
  document.querySelectorAll(".tabbar button").forEach(b =>
    b.classList.toggle("active", b.dataset.tab === tab));
  $("kicker").textContent = t.kicker;
  $("title").textContent = t.title;
  $("subtitle").textContent = v.subtitle;
  $("hero-label").textContent = v.heroLabel;
  $("hero-value").textContent = v.heroValue;
  $("hero-unit").textContent = v.heroUnit;
  $("progress-fill").style.width = v.progress + "%";
  $("hero-left").textContent = v.heroLeft;
  $("hero-right").textContent = v.heroRight;
  $("hero-note").textContent = v.heroNote;
  $("stat1-label").textContent = v.stat1[0];
  $("stat1-value").textContent = v.stat1[1];
  $("stat1-note").textContent = v.stat1[2];
  $("stat2-label").textContent = v.stat2[0];
  $("stat2-value").textContent = v.stat2[1];
  $("stat2-note").textContent = v.stat2[2];
  $("list-title").textContent = t.listTitle;

  const max = Math.max(...v.chart.map(c => c.v), 1);
  $("chart").innerHTML = v.chart.map(c =>
    `<div class="col"><div class="bar" style="height:${Math.max(4, c.v / max * 88)}px"></div><div class="day">${c.day}</div></div>`
  ).join("");

  $("detail").hidden = true;
  $("list").innerHTML = v.list.map((i, idx) =>
    `<button class="card item" data-idx="${idx}"><div><div class="main">${i.main}</div><div class="sub">${i.sub}</div></div><div class="value">${i.value} ›</div></button>`
  ).join("");
  document.querySelectorAll("#list .item").forEach(btn =>
    btn.addEventListener("click", () => {
      const i = v.list[Number(btn.dataset.idx)];
      document.querySelectorAll("#list .item").forEach(b => b.classList.toggle("selected", b === btn));
      $("detail").innerHTML =
        `<button class="close" aria-label="Fermer">×</button><h3>${i.main}</h3>` +
        i.detail.map(r => `<div class="row"><span>${r[0]}</span><strong>${r[1]}</strong></div>`).join("");
      $("detail").hidden = false;
      $("detail").querySelector(".close").addEventListener("click", () => {
        $("detail").hidden = true;
        document.querySelectorAll("#list .item").forEach(b => b.classList.remove("selected"));
      });
      $("detail").scrollIntoView({ behavior: "smooth", block: "nearest" });
    }));
}

document.querySelectorAll(".tabbar button").forEach(b =>
  b.addEventListener("click", () => show(b.dataset.tab)));

fetch("data.json?v=" + Date.now(), { cache: "no-store" })
  .then(r => r.json())
  .then(d => { DATA = d; show("sommeil"); })
  .catch(() => { $("subtitle").textContent = "Données introuvables (data.json)"; });
