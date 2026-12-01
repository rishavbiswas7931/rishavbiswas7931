const user="rishavbiswas7931";
const $=id=>document.getElementById(id);
$("year").textContent=new Date().getFullYear();
const fmt=n=>new Intl.NumberFormat().format(n||0);
const esc=s=>String(s||"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function renderBars(el,items,labelFn,valueFn){
 if(!items.length){el.textContent="No public data available yet.";return;}
 const max=Math.max(1,...items.map(valueFn));
 el.innerHTML=items.map(x=>'<div class="data-bar"><div class="data-bar-head"><span>'+esc(labelFn(x))+'</span><b>'+fmt(valueFn(x))+'</b></div><div class="data-track"><span style="width:'+Math.max(2,valueFn(x)/max*100)+'%"></span></div></div>').join("");
}
async function load(){
 try{
  const headers={Accept:"application/vnd.github+json"};
  const [ur,rr]=await Promise.all([fetch("https://api.github.com/users/"+user,{headers}),fetch("https://api.github.com/users/"+user+"/repos?per_page=100&sort=updated",{headers})]);
  if(!ur.ok||!rr.ok)throw new Error("GitHub's public API is temporarily rate-limited. Your profile links remain available below.");
  const [profile,repos]=await Promise.all([ur.json(),rr.json()]);
  $("repos").textContent=fmt(profile.public_repos);$("followers").textContent=fmt(profile.followers);$("following").textContent=fmt(profile.following);
  $("stars").textContent=fmt(repos.reduce((sum,r)=>sum+r.stargazers_count,0));
  const own=repos.filter(r=>!r.fork);
  const top=[...own].sort((x,y)=>y.stargazers_count-x.stargazers_count).slice(0,5);
  renderBars($("bars"),top,r=>r.name,r=>r.stargazers_count);
  const langTotals={};
  await Promise.all(own.slice(0,30).map(async r=>{try{const q=await fetch(r.languages_url,{headers});if(q.ok){const obj=await q.json();for(const [k,v] of Object.entries(obj))langTotals[k]=(langTotals[k]||0)+v;}}catch(_){}}));
  const languages=Object.entries(langTotals).sort((x,y)=>y[1]-x[1]).slice(0,7);
  renderBars($("langs"),languages,x=>x[0],x=>x[1]);
  const recent=[...own].sort((x,y)=>new Date(y.updated_at)-new Date(x.updated_at)).slice(0,5);
  $("repo-list-items").innerHTML=recent.length?recent.map(r=>'<a class="repo-row" href="'+esc(r.html_url)+'" target="_blank" rel="noreferrer"><span><b>'+esc(r.name)+'</b><small>'+esc(r.description||"Public GitHub repository")+'</small></span><span class="repo-meta">'+esc(r.language||"—")+' ↗</span></a>').join(""):"No public repositories available yet. New public projects will appear here.";
  $("updated").textContent="Live public GitHub data · Refreshed "+new Date().toLocaleString();
 }catch(e){
  $("updated").textContent=e.message;
  $("bars").textContent="Open the repository list on GitHub to view public projects.";
  $("langs").textContent="Language statistics will appear when GitHub data is available.";
  $("repo-list-items").innerHTML='<a class="repo-row" href="https://github.com/'+user+'?tab=repositories">Browse public repositories ↗</a>';
 }
}
load();