// Page guard — put on every members-only page.
// The page is kept hidden (inline style in <head>) until we confirm a signed-in user;
// no user -> bounce to the login page.
import { auth, db } from "./firebase-init.js";
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

const LOGIN = "/index.html";
let resolved = false;

onAuthStateChanged(auth, async user => {
  resolved = true;
  if (user) {
    let isAdmin = false, verified = false;
    try {
      const p = await getDoc(doc(db, "profiles", user.uid));
      if (p.exists()) {
        const d = p.data();
        isAdmin = d.isAdmin === true || (d.name || "").trim().toLowerCase() === "sing";
        verified = d.emailVerified === true;
      }
    } catch (_) {}

    // members-only pages require a verified email (fail closed on any doubt)
    if (!verified) {
      try { await signOut(auth); } catch (_) {}
      location.replace(LOGIN);
      return;
    }

    const path = location.pathname;
    if ((path.endsWith("mtt-poster.html") || path.endsWith("mtt-timer.html")) && !isAdmin) {
      location.replace("/home.html");
      return;
    }

    if (isAdmin) {
      document.querySelectorAll(".admin-only").forEach(el => { el.style.display = ""; });
    }

    document.documentElement.style.visibility = "";   // reveal
    addLogout();
  } else {
    location.replace(LOGIN + "?next=" + encodeURIComponent(location.pathname + location.search));
  }
});

// Safety net: if Firebase never loads (network/SDK issue), don't trap the user on a blank page.
setTimeout(() => { if (!resolved) location.replace(LOGIN); }, 8000);

function addLogout(){
  if (document.getElementById("fp-logout")) return;
  const foot = document.querySelector(".rail-foot");

  // Preferred: tuck 主頁 + 登出 into the bottom of the left rail, just above the live-dot.
  if (foot) {
    foot.style.display = "flex";
    foot.style.flexDirection = "column";
    foot.style.alignItems = "center";
    foot.style.gap = "8px";
    const mk = (tag, id, txt, title) => {
      const el = document.createElement(tag);
      el.id = id; el.textContent = txt; el.title = title;
      el.style.cssText = "display:flex;align-items:center;justify-content:center;width:46px;min-height:30px;"
        + "padding:5px 2px;border-radius:3px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.05);"
        + "color:#c9c9d0;font:800 10px/1.1 system-ui,-apple-system,sans-serif;letter-spacing:.3px;"
        + "text-decoration:none;cursor:pointer";
      return el;
    };
    const home = mk("a", "fp-home", "主頁", "主頁");
    home.href = "/home.html";
    const b = mk("button", "fp-logout", "登出", "登出");
    b.onclick = () => signOut(auth).then(() => location.replace(LOGIN));
    // order top->bottom: 主頁, 登出, then the existing live-dot
    foot.insertBefore(b, foot.firstChild);
    foot.insertBefore(home, foot.firstChild);
    return;
  }

  // Fallback (no rail on the page): fixed pills, top-right.
  const pill = "position:fixed;top:10px;z-index:99999;background:rgba(20,20,23,.85);color:#cfcfd6;border:1px solid #30303a;border-radius:8px;padding:6px 12px;font-size:12px;cursor:pointer;text-decoration:none;-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px)";
  const home = document.createElement("a");
  home.id = "fp-home";
  home.textContent = "⌂ 主頁";
  home.href = "/home.html";
  home.style.cssText = pill + "right:72px";
  document.body.appendChild(home);
  const b = document.createElement("button");
  b.id = "fp-logout";
  b.textContent = "登出";
  b.style.cssText = pill + "right:12px";
  b.onclick = () => signOut(auth).then(() => location.replace(LOGIN));
  document.body.appendChild(b);
}
