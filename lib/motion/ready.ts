/**
 * The "motion-ready" gate. No React here: imported by the root layout (server) and by client code.
 *
 * Initial (hidden) states of [data-reveal] elements exist only under html.motion-ready, so the page is
 * fully visible without JS and with prefers-reduced-motion. The class is set by an inline <head> script
 * before the first paint; MotionReady keeps it in sync after hydration.
 */

export const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
export const MOTION_READY_CLASS = "motion-ready";

/** If the app has not hydrated by then (bundle failed or very slow), drop the class: content must not stay hidden */
const FAILSAFE_MS = 5000;

declare global {
  interface Window {
    /** Set by MotionReady once the app is running */
    __pbMotion?: boolean;
    /** Set by the inline script when the failsafe fired: no intro animations for this load */
    __pbMotionOff?: boolean;
  }
}

export const MOTION_READY_SCRIPT = `(function(){try{var d=document.documentElement;if(matchMedia("${REDUCED_MOTION_QUERY}").matches)return;d.classList.add("${MOTION_READY_CLASS}");setTimeout(function(){if(!window.__pbMotion){window.__pbMotionOff=true;d.classList.remove("${MOTION_READY_CLASS}")}},${FAILSAFE_MS})}catch(e){}})()`;

/** Animations may run (and must reveal what CSS hides). Read inside effects, after MotionReady's layout effect. */
export const isMotionReady = () => document.documentElement.classList.contains(MOTION_READY_CLASS);
