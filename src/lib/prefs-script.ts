// User preferences (language + theme) that must be applied before the first paint.
// Pure module: imported by the root layout (server) and by the client store.

export const LOCALE_KEY = 'wiz.locale';
export const THEME_KEY = 'wiz.theme';

/**
 * Inline script for <head>. It runs while the HTML is parsed, before React
 * loads, so the page never flashes the wrong theme. It must stay in sync with
 * `detectLocale` / `resolveDark` in prefs.ts.
 * See node_modules/next/dist/docs/app/guides/preventing-flash-before-hydration.md
 */
export const PREFS_SCRIPT = `(function(){try{
var d=document.documentElement;
var t=localStorage.getItem("${THEME_KEY}");if(t!=="light"&&t!=="dark")t="system";
var dark=t==="dark"||(t==="system"&&matchMedia("(prefers-color-scheme: dark)").matches);
d.classList.toggle("dark",dark);d.style.colorScheme=dark?"dark":"light";
var l=localStorage.getItem("${LOCALE_KEY}");
if(l!=="en"&&l!=="es"){l="en";var ls=navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language||"en"];
for(var i=0;i<ls.length;i++){var p=String(ls[i]).toLowerCase().slice(0,2);if(p==="es"||p==="en"){l=p;break}}}
d.lang=l;
}catch(e){}})()`;
