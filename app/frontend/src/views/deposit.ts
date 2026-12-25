// Ablage detail ("Ablage kontrollieren"): banner from the report state.

import { api, errMsg, list, type FileEntry } from "../api";
import { clear, h, icon } from "../dom";
import { bytes, date, dateTimeShort, n, plural, seq } from "../fmt";
import { app } from "../state";
import { busy, button, lockedNote, screen, subHeader, toast } from "../ui";
import { stampPending } from "../actions";
import { collapsedFiles, describe, deviationsFirst, MEANING, predecessorText } from "../describe";

export async function renderDeposit(seqNo: number): Promise<HTMLElement> {
  const r = await api.VerifyDeposit(seqNo);
  const d = r.deposit;
  const v = describe(r);

  const filesTiles = h(
    "div",
    { class: "mini-tiles mini-tiles--4" },
    mini("Unverändert", r.files.unchanged),
    mini("Verändert", r.files.changed),
    mini("Fehlt", r.files.missing),
    mini("Hinzugekommen", r.files.added),
  );

  // While another PC holds the lock nothing is fetched here; the banner on
  // the main screen offers the takeover.
  const locked = !!app.status?.lock;
  let retryBtn: HTMLElement | null = null;
  if (v.retry === "stamp") {
    const b: HTMLButtonElement = button("Jetzt nachholen", async () => {
      await stampPending(b);
    }, "secondary", { disabled: locked });
    retryBtn = h("div", { class: "actions" }, b, locked ? lockedNote() : null);
  } else if (v.retry === "setup") {
    retryBtn = h("div", { class: "actions" }, h("a", { href: "#/einstellungen", class: "btn btn--secondary" }, "Jetzt einrichten"));
  }

  const chainFindings = list(r.chainFindings);

  const saveBtn = button("Archivprotokoll (PDF) speichern", () => {
    void busy(saveBtn, "Wird gespeichert …", async () => {
      const path = await api.SaveProtocol(d.seq);
      if (path) toast(`Archivprotokoll gespeichert: ${path}`);
    });
  }, "primary");

  const revealBtn = button("Im Explorer zeigen", async () => {
    try {
      await api.RevealDeposit(d.seq);
    } catch (e) {
      toast(errMsg(e), "error");
    }
  });

  return screen(
    subHeader(`Ablage ${seq(d.seq)} · ${d.name}`, r.readOnly, [revealBtn, saveBtn]),
    [
      h(
        "section",
        { class: `result result--${v.tone}`, "aria-label": "Ergebnis" },
        h("span", { class: "result__icon" }, icon(v.icon, 22, v.icon === "clock" ? 2 : 2.4)),
        h("div", null, h("h2", { class: "result__title" }, v.title), h("p", { class: "result__lead" }, v.lead), v.meaning !== "none" ? h("p", { class: "result__meaning" }, MEANING[v.meaning]) : null),
      ),
      h(
        "section",
        { class: "card card--pad card--stack", "aria-labelledby": "h-zeitstempel" },
        h("h2", { class: "card__h", id: "h-zeitstempel" }, "Zeitstempel"),
        h("div", { class: "stamp-row" }, h("span", { class: "stamp-row__title" }, v.stampTitle), v.stampTime ? h("span", null, v.stampTime) : null),
        h("div", { class: "muted small" }, v.stampDetail),
        retryBtn,
      ),
      h(
        "section",
        { class: "card card--pad", "aria-labelledby": "h-dateien" },
        h("h2", { class: "card__h", id: "h-dateien" }, "Dateien"),
        filesTiles,
        fileTable(list(r.fileList)),
      ),
      h(
        "section",
        { class: "pair", "aria-label": "Reihenfolge und Aufbewahrung" },
        h(
          "div",
          { class: "card card--pad2" },
          h("h2", { class: "card__h" }, "Reihenfolge"),
          h("p", { class: "m0" }, predecessorText(r)),
          chainFindings.length ? h("ul", { class: "finding-list" }, ...chainFindings.map((f) => h("li", null, f))) : null,
        ),
        h(
          "div",
          { class: "card card--pad2" },
          h("h2", { class: "card__h" }, "Aufbewahrung"),
          h("p", { class: "m0" }, `Belegjahr ${d.belegjahr} · gewählte Frist ${r.retentionYears} Jahre, gewöhnlich bis ${date(r.retentionUntil)}`),
          h("p", { class: "muted small mt4" }, "Ein abweichendes Wirtschaftsjahr oder ein anhängiges Verfahren verlängern die Frist (§ 132 Abs. 1 BAO)."),
        ),
      ),
      h(
        "details",
        { class: "card card--details" },
        h("summary", null, icon("chevronDown", 16, 2, "details__chevron"), "Technische Details"),
        h("div", { class: "details__label" }, "Prüfwert"),
        h("div", { class: "mono break" }, r.root),
      ),
    ],
  );
}

function mini(label: string, value: number): HTMLElement {
  return h("div", { class: "mini-tile" }, h("div", { class: "mini-tile__label" }, label), h("div", { class: "mini-tile__value" }, n(value)));
}

const FIRST_FILES = 10;

/** Result of this check per file: [label, tone, icon]. */
const FILE_STATE: Record<string, [string, string, string]> = {
  unveraendert: ["unverändert", "green", "check"],
  veraendert: ["verändert", "red", "warn"],
  fehlt: ["fehlt", "red", "warn"],
  hinzugekommen: ["hinzugekommen", "amber", "warn"],
};

/** Every file of the Ablage with its own check result; long lists open on request. */
function fileTable(all0: FileEntry[]): HTMLElement | null {
  if (!all0.length) return null;
  const files = deviationsFirst(all0);
  const short = collapsedFiles(files, FIRST_FILES);
  let all = short.length === files.length;
  const body = h("tbody", null);
  const more = h("div", { class: "table__more" });
  const render = () => {
    clear(body);
    for (const f of all ? files : short) {
      const [label, tone, ic] = FILE_STATE[f.state] ?? [f.state, "grey", "info"];
      body.appendChild(
        h(
          "tr",
          null,
          h("td", { class: "file-table__path break" }, f.path),
          h("td", { class: "file-table__num" }, f.size > 0 ? bytes(f.size) : "–"),
          h("td", { class: "file-table__date" }, f.mtime ? dateTimeShort(f.mtime) : "–"),
          h("td", null, h("span", { class: `file-state state--${tone}` }, icon(ic, 14, 2.4), label)),
        ),
      );
    }
    clear(more);
    if (short.length < files.length) {
      more.appendChild(
        button(all ? "Nur die ersten anzeigen" : `Alle ${plural(files.length, "Datei", "Dateien")} anzeigen`, () => {
          all = !all;
          render();
          // The button was replaced: the page takes the keyboard to read on,
          // or the new button after folding the list.
          if (all) body.closest<HTMLElement>("main")?.focus({ preventScroll: true });
          else more.querySelector("button")?.focus();
        }, "text"),
      );
    }
  };
  render();
  return h(
    "div",
    { class: "file-table-wrap" },
    h(
      "table",
      { class: "file-table" },
      h("thead", null, h("tr", null, ...["Datei", "Größe", "Änderungsdatum", "Kontrolle"].map((t) => h("th", { scope: "col" }, t)))),
      body,
    ),
    more,
  );
}
