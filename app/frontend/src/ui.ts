// Shared UI building blocks.

import { h, icon, clear } from "./dom";
import { errMsg } from "./api";
import logoUrl from "./logo.svg";
import type { Tone } from "./text";

export type Variant = "primary" | "secondary" | "link" | "text" | "plain-link" | "inline-link";

export function button(
  label: string | Node | (string | Node)[],
  onClick: (ev: MouseEvent) => void,
  variant: Variant = "secondary",
  attrs: Record<string, unknown> = {},
): HTMLButtonElement {
  const cls = ["btn", `btn--${variant}`, attrs.class].filter(Boolean).join(" ");
  return h("button", { type: "button", ...attrs, class: cls, onClick }, ...(Array.isArray(label) ? label : [label]));
}

/** Runs an async action while the button shows a busy label. */
export async function busy<T>(btn: HTMLButtonElement, busyLabel: string, fn: () => Promise<T>): Promise<T | undefined> {
  const old = Array.from(btn.childNodes);
  btn.disabled = true;
  btn.setAttribute("aria-busy", "true");
  btn.textContent = busyLabel;
  try {
    return await fn();
  } catch (e) {
    toast(errMsg(e), "error");
    return undefined;
  } finally {
    if (btn.isConnected) {
      btn.disabled = false;
      btn.removeAttribute("aria-busy");
      clear(btn);
      old.forEach((n) => btn.appendChild(n));
    }
  }
}

const TONE_ICON: Record<Tone | "blue", string> = {
  green: "check",
  neutral: "info",
  amber: "clock",
  grey: "info",
  red: "warn",
  blue: "search",
};

/** A full-width notice box (Main screen banners). */
export function banner(
  tone: Tone | "blue",
  label: string,
  title: string,
  text: string | Node | null,
  action: Node | null = null,
  iconName = TONE_ICON[tone],
): HTMLElement {
  return h(
    "section",
    { class: `banner banner--${tone}`, "aria-label": label },
    icon(iconName, 20, tone === "green" ? 2.4 : 2.2, "banner__icon"),
    h("span", { class: "banner__text" }, title ? h("strong", null, title) : null, title && text ? " " : null, text),
    action,
  );
}

let toastTimer = 0;

/** Short message; errors use role=alert so screen readers announce them. */
export function toast(message: string, kind: "error" | "ok" = "ok"): void {
  const box = document.getElementById("toasts");
  if (!box) return;
  clear(box);
  const el = h(
    "div",
    { class: `toast toast--${kind}`, role: kind === "error" ? "alert" : "status" },
    icon(kind === "error" ? "warn" : "check", 18, 2.2),
    h("span", null, message),
    h("button", { type: "button", class: "toast__close", "aria-label": "Meldung schließen", onClick: () => clear(box) }, "×"),
  );
  box.appendChild(el);
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => clear(box), kind === "error" ? 12000 : 5000);
}

export interface DialogHandle {
  el: HTMLDialogElement;
  body: HTMLElement;
  close: () => void;
  /** While locked, Esc and backdrop do not close (e.g. during archiving). */
  lock: (locked: boolean) => void;
}

/** Opens a modal native <dialog> (focus trap, Esc, aria-modal for free). */
export function openDialog(labelledBy: string, width: "narrow" | "wide" = "narrow", onClose?: () => void): DialogHandle {
  const body = h("div", { class: "dialog__body" });
  const el = h("dialog", { class: `dialog dialog--${width}`, "aria-labelledby": labelledBy }, body);
  let locked = false;
  el.addEventListener("cancel", (ev) => {
    if (locked) ev.preventDefault();
  });
  el.addEventListener("close", () => {
    el.remove();
    onClose?.();
  });
  document.body.appendChild(el);
  el.showModal();
  return {
    el,
    body,
    close: () => el.close(),
    lock: (l) => {
      locked = l;
    },
  };
}

/**
 * The scrolling part of a dialog. While it overflows it is a keyboard stop:
 * the browser skips a scroll area that has controls inside, and the footer
 * buttons are outside of it.
 */
export function dialogContent(labelledBy: string, ...children: (Node | null)[]): HTMLElement {
  const el = h("div", { class: "dialog__content", role: "region", "aria-labelledby": labelledBy }, ...children);
  const update = () => {
    if (el.scrollHeight > el.clientHeight + 1) el.tabIndex = 0;
    else el.removeAttribute("tabindex");
  };
  const watch = new ResizeObserver(update);
  watch.observe(el);
  for (const c of el.children) watch.observe(c);
  return el;
}

/** Dialog header with the title the dialog is labelled by. */
export function dialogHead(id: string, title: string): HTMLElement {
  return h("header", { class: "dialog__head" }, h("h1", { id, class: "dialog__title" }, title));
}

/** The app mark. Drawn for 32 px (scripts/icons.mjs): never scale it. */
export function logo(): HTMLElement {
  return h("img", { src: logoUrl, width: 32, height: 32, alt: "", class: "brand__logo" });
}

/** A settings group: heading, then one card per setting. */
export function group(id: string, title: string, badge: Node | null, ...children: (Node | null)[]): HTMLElement {
  return h("section", { class: "group", "aria-labelledby": id }, h("div", { class: "group__head" }, h("h2", { id, class: "group__title" }, title), badge), ...children);
}

/** One setting: title and description left, control right. id: the control
 * the title labels; without one the title gets labelId for aria. */
export function setting(title: string, desc: string | Node | null, control: Node | Node[], opt: { id?: string; labelId?: string; auto?: boolean } = {}): HTMLElement {
  return h(
    "div",
    { class: "card setting" },
    h(
      "div",
      { class: "setting__text" },
      opt.id ? h("label", { for: opt.id, class: "setting__title" }, title) : h("span", { id: opt.labelId, class: "setting__title" }, title),
      desc ? h("div", { class: "setting__desc" }, desc) : null,
    ),
    h("div", { class: `setting__control${opt.auto ? " setting__control--auto" : ""}` }, control),
  );
}

/** Label of a view-only archive (write-protected folder, spec §9). */
export function readOnlyBadge(): HTMLElement {
  return h("span", { class: "badge badge--blue" }, icon("search", 14, 2.2), "Nur Ansicht");
}

/**
 * A screen: header and footer stay, only the content scrolls. Everything
 * shares one column (--column), so edges stay put from screen to screen.
 */
export function screen(header: HTMLElement, content: (Node | null)[], footer: HTMLElement | null = null): HTMLElement {
  return h("div", { class: "screen" }, header, h("main", { class: "page", tabindex: "-1" }, ...content), footer);
}

/** Sub-page header: "‹ Übersicht / Title", read-only label, actions right. */
export function subHeader(title: string, readOnly: boolean, actions: Node[] = [], back = { href: "#/", label: "Übersicht" }): HTMLElement {
  return h(
    "header",
    { class: "topbar" },
    h(
      "div",
      { class: "topbar__inner" },
      h("a", { href: back.href, class: "back-link" }, icon("back", 18, 2), back.label),
      h("span", { class: "muted", "aria-hidden": "true" }, "/"),
      h("h1", { class: "topbar__title", title }, title),
      readOnly ? readOnlyBadge() : null,
      actions.length ? h("div", { class: "topbar__nav" }, ...actions) : null,
    ),
  );
}

/**
 * Long dialog text: the content scrolls with a visible scrollbar, and the
 * footer says "Weiteren Text durch Scrollen lesen" until the end is reached.
 */
export function scrollCue(content: HTMLElement, actions: HTMLElement): void {
  const cue = h("span", { class: "scroll-cue", "aria-live": "polite" }, "Weiteren Text durch Scrollen lesen ", h("span", { "aria-hidden": "true" }, "↓"));
  actions.classList.add("dialog__actions--cue");
  actions.prepend(cue);
  content.classList.add("dialog__content--scroll");
  const update = () => {
    cue.hidden = content.scrollTop + content.clientHeight >= content.scrollHeight - 4;
  };
  content.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  requestAnimationFrame(update);
}

/** Read-only path box with a button next to it. */
export function pathField(label: string, path: string, buttonEl: Node | null, id?: string): HTMLElement {
  return h(
    "div",
    { class: "field" },
    h("span", { class: "field__label", id }, label),
    h(
      "div",
      { class: "path-row" },
      h("span", { class: "path-box mono", "aria-labelledby": id }, path ? pathText(path) : "Noch nicht gewählt"),
      buttonEl,
    ),
  );
}

/**
 * A path as text that may wrap after each separator (\ or /) instead of
 * inside a name: "…\demo\<wbr>Betriebspruefung-2026". Copying the text
 * gives the path unchanged (<wbr> adds no characters).
 */
export function pathText(path: string): HTMLElement {
  // One element: inside a flex box (.path-box) every <wbr> would otherwise
  // become a flex item of its own.
  // Each segment is an inline-block (.path-seg), so a line breaks at a
  // separator first ("…\demo\" / "Betriebspruefung-2026") and inside a
  // segment only when the segment alone is wider than the box.
  const out = h("span", { class: "path-text" });
  for (const part of path.split(/(?<=[\\/])/)) {
    if (out.childNodes.length) out.append(h("wbr"));
    out.append(h("span", { class: "path-seg" }, part));
  }
  return out;
}

/** Replaces the content of a path box. */
export function setPath(el: HTMLElement, path: string): void {
  clear(el);
  el.append(pathText(path));
}

/** Short note next to actions that wait while another PC holds the lock. */
export function lockedNote(): HTMLElement {
  return h("span", { class: "locked-note" }, icon("lock", 14, 2), "Archiv gesperrt");
}
