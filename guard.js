// Page guard — put on every members-only page.
// The page is kept hidden (inline style in <head>) until we confirm a signed-in user;
// no user -> bounce to the login page.
import { auth } from "./firebase-init.js";
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";

const LOGIN = "/index.html";
let resolved = false;

onAuthStateChanged(auth, user => {
  resolved = true;
  if (user) {
    document.documentElement.style.visibility = "";   // reveal
    addLogout();
  } else {
    location.replace(LOGIN);
  }
});

// Safety net: if Firebase never loads (network/SDK issue), don't trap the user on a blank page.
setTimeout(() => { if (!resolved) location.replace(LOGIN); }, 8000);

function addLogout(){
  if (document.getElementById("fp-logout")) return;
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
