const $ = (id) => document.getElementById(id);
$("switchApp").href=`${location.protocol}//${location.hostname}:8090`;
const fields = ["image","workdir","install","command","port","user","env","multi"];
const presets = {
  node:{image:"node:22-alpine",workdir:"/app",install:"npm ci --omit=dev",command:"npm start",port:"3000",user:"node",env:"NODE_ENV=production"},
  python:{image:"python:3.13-slim",workdir:"/app",install:"pip install --no-cache-dir -r requirements.txt",command:"python app.py",port:"8000",user:"",env:"PYTHONDONTWRITEBYTECODE=1\nPYTHONUNBUFFERED=1"},
  go:{image:"golang:1.24-alpine",workdir:"/app",install:"go mod download",command:"./server",port:"8080",user:"",env:"CGO_ENABLED=0"},
  static:{image:"nginx:1.29-alpine",workdir:"/usr/share/nginx/html",install:"",command:"nginx -g 'daemon off;'",port:"80",user:"",env:""},
  custom:{image:"alpine:3.22",workdir:"/app",install:"",command:"",port:"8080",user:"",env:""}
};
function shellWords(value){const words=value.match(/(?:[^\s"']+|"[^"]*"|'[^']*')+/g)||[];return JSON.stringify(words.map(x=>x.replace(/^(['"])(.*)\1$/,"$2")));}
function generate(){
  const v=Object.fromEntries(fields.map(id=>[id,$(id).type==="checkbox"?$(id).checked:$(id).value.trim()]));
  let lines=[];
  if(v.multi){lines.push(`# syntax=docker/dockerfile:1`,`FROM ${v.image} AS build`,`WORKDIR ${v.workdir}`);}
  else lines.push(`# syntax=docker/dockerfile:1`,`FROM ${v.image}`,`WORKDIR ${v.workdir}`);
  const preset=$("preset").value;
  if(preset==="node") lines.push("COPY package*.json ./");
  else if(preset==="python") lines.push("COPY requirements*.txt ./");
  else if(preset==="go") lines.push("COPY go.mod go.sum* ./");
  if(v.install) lines.push(`RUN ${v.install}`);
  lines.push("COPY . .");
  if(v.multi){
    if(preset==="go") lines.push("RUN go build -o /out/server .","","FROM alpine:3.22","WORKDIR /app","COPY --from=build /out/server ./server");
    else lines.push("","# 将构建产物复制到轻量运行阶段","FROM "+v.image,"WORKDIR "+v.workdir,`COPY --from=build ${v.workdir} ${v.workdir}`);
  }
  v.env.split(/\n+/).map(x=>x.trim()).filter(Boolean).forEach(x=>lines.push(`ENV ${x}`));
  if(v.user) lines.push(`USER ${v.user}`);
  if(v.port) lines.push(`EXPOSE ${v.port}`);
  if(v.command) lines.push(`CMD ${shellWords(v.command)}`);
  $("output").textContent=lines.join("\n")+"\n";
}
$("preset").addEventListener("change",()=>{const preset=$("preset").value,p=presets[preset];Object.entries(p).forEach(([k,v])=>$(k).value=v);$("multi").checked=preset==="go";generate()});
fields.forEach(id=>$(id).addEventListener("input",generate));
$("copy").addEventListener("click",async()=>{await navigator.clipboard.writeText($("output").textContent);note("已复制到剪贴板")});
$("download").addEventListener("click",()=>{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([$("output").textContent],{type:"text/plain"}));a.download="Dockerfile";a.click();URL.revokeObjectURL(a.href);note("Dockerfile 已下载")});
$("reset").addEventListener("click",()=>{$("preset").value="node";$("preset").dispatchEvent(new Event("change"));note("已恢复默认配置")});
function note(text){$("status").textContent=text;$("status").classList.add("ok");setTimeout(()=>$("status").classList.remove("ok"),1800)}
generate();
