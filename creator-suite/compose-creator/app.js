const $=id=>document.getElementById(id);let mode="image";
$("switchApp").href=`${location.protocol}//${location.hostname}:8080`;
const ids=["project","service","restart","image","build","hostPort","containerPort","env","volumes","depends","health"];
const q=s=>`'${String(s).replaceAll("'","''")}'`;
function generate(){
 const v=Object.fromEntries(ids.map(id=>[id,$(id).type==="checkbox"?$(id).checked:$(id).value.trim()]));
 const service=(v.service||"app").replace(/[^a-zA-Z0-9._-]/g,"-")||"app",indent="    ";let lines=[`name: ${q(v.project||"my-app")}`,"","services:",`  ${service}:`];
 lines.push(mode==="image"?`${indent}image: ${v.image||"nginx:alpine"}`:`${indent}build: ${v.build||"."}`);
 lines.push(`${indent}restart: ${v.restart}`);
 if(v.hostPort&&v.containerPort)lines.push(`${indent}ports:`,`${indent}  - ${q(v.hostPort+":"+v.containerPort)}`);
 const env=v.env.split(/\n+/).map(x=>x.trim()).filter(Boolean);if(env.length)lines.push(`${indent}environment:`,...env.map(x=>`${indent}  - ${q(x)}`));
 const vols=v.volumes.split(/\n+/).map(x=>x.trim()).filter(Boolean);if(vols.length)lines.push(`${indent}volumes:`,...vols.map(x=>`${indent}  - ${q(x)}`));
 const deps=v.depends.split(",").map(x=>x.trim()).filter(Boolean);if(deps.length)lines.push(`${indent}depends_on:`,...deps.map(x=>`${indent}  - ${x}`));
 if(v.health){const port=v.containerPort||80;lines.push(`${indent}healthcheck:`,`${indent}  test: ["CMD", "wget", "-q", "--spider", "http://127.0.0.1:${port}/"]`,`${indent}  interval: 30s`,`${indent}  timeout: 5s`,`${indent}  retries: 3`)}
 $("output").textContent=lines.join("\n")+"\n";
}
ids.forEach(id=>$(id).addEventListener("input",generate));
document.querySelectorAll("[data-mode]").forEach(btn=>btn.addEventListener("click",()=>{mode=btn.dataset.mode;document.querySelectorAll("[data-mode]").forEach(x=>x.classList.toggle("active",x===btn));$("imageRow").hidden=mode!=="image";$("buildRow").hidden=mode!=="build";generate()}));
$("copy").addEventListener("click",async()=>{await navigator.clipboard.writeText($("output").textContent);note("已复制到剪贴板")});
$("download").addEventListener("click",()=>{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([$("output").textContent],{type:"application/yaml"}));a.download="compose.yaml";a.click();URL.revokeObjectURL(a.href);note("compose.yaml 已下载")});
$("reset").addEventListener("click",()=>{$("builder").reset();mode="image";document.querySelector('[data-mode="image"]').click();note("已恢复默认配置")});
function note(text){$("status").textContent=text;$("status").classList.add("ok");setTimeout(()=>$("status").classList.remove("ok"),1800)}generate();
