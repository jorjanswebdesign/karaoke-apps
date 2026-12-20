const $ = id => document.getElementById(id);
const v = $("v");
let videos = [], idx = 0, shuffle = false, repeat = false;

let repoUrl  = localStorage.repoUrl  || APP_CONFIG.repoUrl;
let logoUrl  = localStorage.logoUrl  ?? APP_CONFIG.logoUrl;
let appTitle = localStorage.appTitle || APP_CONFIG.title;

function parseRepo(u){
  const m = String(u).replace(/\.git$/,"").match(/github\.com[/:]([^/]+)\/([^/#?]+)/);
  return m ? { owner:m[1], repo:m[2] } : null;
}
function applyBranding(){
  const r = parseRepo(repoUrl);
  const src = logoUrl || (r ? `https://github.com/${r.owner}.png` : "");
  $("logo").src = src; $("logo2").src = src; $("favicon").href = src;
  $("appTitle").textContent = appTitle; document.title = appTitle;
}

// Recursively scan repo folders via GitHub Contents API
async function scan(path, r){
  const branch = APP_CONFIG.branch ? `?ref=${encodeURIComponent(APP_CONFIG.branch)}` : "";
  const res = await fetch(`https://api.github.com/repos/${r.owner}/${r.repo}/contents/${path}${branch}`);
  if(!res.ok) throw new Error("GitHub API " + res.status + (res.status===403 ? " (rate limit, try again later)" : ""));
  const items = await res.json();
  let out = [];
  for(const it of items){
    if(it.type === "dir") out.push(...await scan(it.path, r));
    else if(/\.(mp4|webm|mov|m4v)$/i.test(it.name))
      out.push({ name: it.name.replace(/\.[^.]+$/,"").replace(/[_-]+/g," "), url: it.download_url, path: it.path });
  }
  return out;
}

async function load(){
  $("msg").textContent = "Loading videos from GitHub…";
  applyBranding();
  const r = parseRepo(repoUrl);
  if(!r){ $("msg").textContent = "Invalid GitHub repo URL"; return; }
  try{
    videos = await scan("", r);
    videos.sort((a,b)=>a.name.localeCompare(b.name));
    $("count").textContent = `${videos.length} videos • ${r.owner}/${r.repo}`;
    render();
    if(videos.length) playAt(Math.min(idx, videos.length-1), false);
    else $("msg").textContent = "No videos found in repo";
  }catch(e){ $("msg").textContent = e.message; }
}

function render(){
  const q = $("search").value.toLowerCase();
  $("list").innerHTML = "";
  videos.forEach((x,i)=>{
    if(q && !x.name.toLowerCase().includes(q)) return;
    const d = document.createElement("div");
    d.className = "item" + (i===idx ? " active" : "");
    d.textContent = `${i+1}. ${x.name}`;
    d.onclick = ()=>{ playAt(i,true); toggleDrawer(false); };
    $("list").appendChild(d);
  });
}

function playAt(i, autoplay=true){
  if(!videos.length) return;
  idx = (i + videos.length) % videos.length;
  v.src = videos[idx].url;
  $("title").textContent = videos[idx].name;
  $("msg").textContent = "";
  render();
  if(autoplay) v.play().catch(()=>{});
}
const next = ()=> playAt(shuffle ? Math.floor(Math.random()*videos.length) : idx+1);
const prev = ()=> playAt(idx-1);
const togglePlay = ()=> v.paused ? v.play() : v.pause();
function toggleDrawer(open){
  $("drawer").classList.toggle("open", open);
  $("scrim").style.display = open ? "block" : "none";
}
const fmt = s => isFinite(s) ? `${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,"0")}` : "0:00";

$("burger").onclick = ()=>toggleDrawer(true);
$("close").onclick  = ()=>toggleDrawer(false);
$("scrim").onclick  = ()=>toggleDrawer(false);
$("refresh").onclick = load;
$("search").oninput = render;
$("play").onclick = togglePlay;
v.onclick = togglePlay;               // tap anywhere on video = play/pause with audio
$("next").onclick = next;
$("prev").onclick = prev;
$("shuffle").onclick = e=>{ shuffle=!shuffle; e.target.classList.toggle("on",shuffle); };
$("repeat").onclick  = e=>{ repeat=!repeat;  e.target.classList.toggle("on",repeat); };
$("mute").onclick = e=>{ v.muted=!v.muted; e.target.textContent = v.muted ? "🔇" : "🔊"; };
$("full").onclick = ()=> document.fullscreenElement ? document.exitFullscreen()
                                                       : document.documentElement.requestFullscreen();
v.onplay  = ()=> $("play").textContent = "⏸";
v.onpause = ()=> $("play").textContent = "▶";
v.onended = ()=> repeat ? playAt(idx,true) : next();
v.onloadedmetadata = ()=> $("dur").textContent = fmt(v.duration);
v.ontimeupdate = ()=>{
  $("cur").textContent = fmt(v.currentTime);
  if(v.duration) $("seek").value = v.currentTime / v.duration * 1000;
};
$("seek").oninput = e=>{ if(v.duration) v.currentTime = e.target.value/1000 * v.duration; };

// Swipe up = next, swipe down = prev (autoplays with audio)
let ty = null;
addEventListener("touchstart", e=> ty = e.touches[0].clientY, {passive:true});
addEventListener("touchend", e=>{
  if(ty===null || $("drawer").classList.contains("open")) return;
  const dy = e.changedTouches[0].clientY - ty;
  if(Math.abs(dy) > 70) dy < 0 ? next() : prev();
  ty = null;
}, {passive:true});

// Settings (saved in browser)
$("repo").value = repoUrl; $("logoUrl").value = logoUrl; $("titleInput").value = appTitle;
$("save").onclick = ()=>{
  repoUrl = $("repo").value.trim(); logoUrl = $("logoUrl").value.trim();
  appTitle = $("titleInput").value.trim() || "Karaoke Player";
  localStorage.repoUrl = repoUrl; localStorage.logoUrl = logoUrl; localStorage.appTitle = appTitle;
  idx = 0; toggleDrawer(false); load();
};
$("reset").onclick = ()=>{ localStorage.clear(); location.reload(); };

load();
