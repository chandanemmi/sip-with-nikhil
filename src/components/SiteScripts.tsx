"use client";

import { useEffect } from "react";
import scripts from "@/content/scripts.json";

/**
 * Loads the site's behaviour scripts (calculators, Research, Family Tool, ...) in the
 * exact original order. They are classic scripts that share globals and are called from
 * inline onclick handlers in the markup, so they must stay global and ordered.
 *
 * Scripts are injected with async=false (preserves order) and one failing script
 * does not stop the next ones, matching how the browser treated the original page.
 */
let started = false;

export default function SiteScripts() {
  useEffect(() => {
    if (started) return;
    started = true;

    // Scripts were written to run before DOMContentLoaded; replay those handlers once all are loaded.
    const held: EventListenerOrEventListenerObject[] = [];
    const realAdd = document.addEventListener.bind(document);
    document.addEventListener = ((type: string, fn: any, opts?: any) => {
      if (type === "DOMContentLoaded") held.push(fn);
      else realAdd(type, fn, opts);
    }) as typeof document.addEventListener;

    let i = 0;
    const next = () => {
      if (i >= scripts.length) {
        document.addEventListener = realAdd as typeof document.addEventListener;
        held.forEach((fn) => {
          try {
            typeof fn === "function" ? fn(new Event("DOMContentLoaded")) : fn.handleEvent(new Event("DOMContentLoaded"));
          } catch (e) {
            console.warn("init error", e);
          }
        });
        return;
      }
      const el = document.createElement("script");
      el.src = scripts[i++];
      el.async = false;
      el.onload = next;
      el.onerror = next;
      document.body.appendChild(el);
    };
    next();
  }, []);

  return null;
}
