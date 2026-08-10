const $=id=>document.getElementById(id);
$("dockerLink").href=`${location.protocol}//${location.hostname}:8080`;
$("composeLink").href=`${location.protocol}//${location.hostname}:8090`;
const ids=["kind","replicas","name","namespace","image","containerPort","pullPolicy","serviceType","servicePort","nodePort","env","requestCpu","requestMemory","limitCpu","limitMemory","health","healthPath"];
const quote=value=>`'${String(value).replaceAll("'","''")}'`;
const safeName=value=>(value.toLowerCase().replace(/[^a-z0-9-]/g,"-").replace(/^-+|-+$/g,"").slice(0,63)||"my-app");

function generate(){
  const v=Object.fromEntries(ids.map(id=>[id,$(id).type==="checkbox"?$(id).checked:$(id).value.trim()]));
  const name=safeName(v.name),namespace=safeName(v.namespace||"default"),port=Number(v.containerPort)||80,replicas=Math.max(1,Number(v.replicas)||1);
  const env=v.env.split(/\n+/).map(line=>line.trim()).filter(Boolean).map(line=>{const pos=line.indexOf("=");return pos<1?null:{name:line.slice(0,pos).trim().replace(/[^A-Za-z0-9_]/g,"_"),value:line.slice(pos+1)};}).filter(Boolean);
  const lines=[
    "apiVersion: apps/v1",`kind: ${v.kind}`,"metadata:",`  name: ${name}`,`  namespace: ${namespace}`,"  labels:",`    app.kubernetes.io/name: ${name}`,"spec:",`  replicas: ${replicas}`
  ];
  if(v.kind==="StatefulSet") lines.push(`  serviceName: ${name}`);
  lines.push("  selector:","    matchLabels:",`      app.kubernetes.io/name: ${name}`,"  template:","    metadata:","      labels:",`        app.kubernetes.io/name: ${name}`,"    spec:","      containers:",`        - name: ${name}`,`          image: ${quote(v.image||"nginx:alpine")}`,`          imagePullPolicy: ${v.pullPolicy}`,"          ports:",`            - name: http`,`              containerPort: ${port}`,"              protocol: TCP");
  if(env.length){lines.push("          env:");env.forEach(item=>lines.push(`            - name: ${item.name}`,`              value: ${quote(item.value)}`));}
  lines.push("          resources:","            requests:",`              cpu: ${quote(v.requestCpu||"100m")}`,`              memory: ${quote(v.requestMemory||"128Mi")}`,"            limits:",`              cpu: ${quote(v.limitCpu||"500m")}`,`              memory: ${quote(v.limitMemory||"512Mi")}`);
  if(v.health){const path=v.healthPath||"/";lines.push("          readinessProbe:","            httpGet:",`              path: ${quote(path)}`,`              port: ${port}`,"            initialDelaySeconds: 5","            periodSeconds: 10","          livenessProbe:","            httpGet:",`              path: ${quote(path)}`,`              port: ${port}`,"            initialDelaySeconds: 15","            periodSeconds: 20");}
  if(v.serviceType!=="None"){
    const servicePort=Number(v.servicePort)||80;
    lines.push("---","apiVersion: v1","kind: Service","metadata:",`  name: ${name}`,`  namespace: ${namespace}`,"spec:",`  type: ${v.serviceType}`,"  selector:",`    app.kubernetes.io/name: ${name}`,"  ports:","    - name: http",`      port: ${servicePort}`,`      targetPort: ${port}`,"      protocol: TCP");
    const nodePort=Number(v.nodePort);if(v.serviceType==="NodePort"&&nodePort>=30000&&nodePort<=32767)lines.push(`      nodePort: ${nodePort}`);
  }
  $("output").textContent=lines.join("\n")+"\n";$("filename").textContent=`${name}.yaml`;
}

ids.forEach(id=>$(id).addEventListener("input",generate));
$("serviceType").addEventListener("change",()=>{$("nodePortRow").hidden=$("serviceType").value!=="NodePort";generate()});
$("health").addEventListener("change",()=>{$("healthPathRow").hidden=!$("health").checked;generate()});
$("copy").addEventListener("click",async()=>{await navigator.clipboard.writeText($("output").textContent);note("已复制到剪贴板")});
$("download").addEventListener("click",()=>{const name=safeName($("name").value);const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([$("output").textContent],{type:"application/yaml"}));a.download=`${name}.yaml`;a.click();URL.revokeObjectURL(a.href);note(`${name}.yaml 已下载`)});
$("reset").addEventListener("click",()=>{$("builder").reset();$("nodePortRow").hidden=true;$("healthPathRow").hidden=false;generate();note("已恢复默认配置")});
function note(text){$("status").textContent=text;$("status").classList.add("ok");setTimeout(()=>$("status").classList.remove("ok"),1800)}
generate();
