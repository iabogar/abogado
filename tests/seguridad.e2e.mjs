// Pruebas de seguridad de punta a punta. Requiere una base de PRUEBA (nunca la de producción):
//   1) TURSO_DATABASE_URL=file:prueba.db npm run db:init  y crea el código beta IAB-TEST1-ABCDE
//   2) inicia el servidor con WOMPI_EVENTS_SECRET=secreto_eventos y las demás variables de prueba
//   3) node tests/seguridad.e2e.mjs   (BASE_URL=http://localhost:3000 por defecto)
import crypto from "crypto";
const BASE = process.env.BASE_URL || "http://localhost:3000";
const B = BASE + "/api/v1";
const j=async(r)=>({s:r.status,b:await r.json().catch(()=>null)});
const post=(u,b,t)=>fetch(B+u,{method:"POST",headers:{"Content-Type":"application/json",...(t?{Authorization:"Bearer "+t}:{})},body:JSON.stringify(b)}).then(j);
const get=(u,t)=>fetch(B+u,{headers:t?{Authorization:"Bearer "+t}:{}}).then(j);
const ok=(c,m)=>console.log((c?"✅":"❌")+" "+m);

let r=await post("/auth/register",{email:"a@x.co",password:"clave1234",nombre:"Abogada A"});
ok(r.s===400,"registro sin aceptar términos → 400 ("+r.b?.message+")");
r=await post("/auth/register",{email:"a@x.co",password:"corta",nombre:"Abogada A",acepta_terminos:true});
ok(r.s===400,"contraseña débil → 400");
r=await post("/auth/register",{email:"A@x.co",password:"clave1234",nombre:"Abogada A",acepta_terminos:true});
ok(r.s===200 && r.b.abogado.plan_id==="free" && r.b.abogado.consultas_ia_limite===5,"registro A → free, límite 5");
const tA=r.b.token;
r=await post("/auth/register",{email:"b@x.co",password:"clave1234",nombre:"Abogado B",acepta_terminos:true,codigo_beta:"IAB-TEST1-ABCDE"});
ok(r.b.abogado.plan_id==="pro" && r.b.abogado.plan_trial===true && r.b.abogado.consultas_ia_limite===100,"registro B con código beta → pro temporal, límite 100");
const tB=r.b.token;
r=await post("/auth/register",{email:"c@x.co",password:"clave1234",nombre:"Abogado C",acepta_terminos:true,codigo_beta:"IAB-TEST1-ABCDE"});
ok(r.b.abogado.plan_id==="free" && /utilizado/.test(r.b.mensaje),"código beta ya usado → free ("+r.b.mensaje+")");

r=await post("/auth/login",{email:"a@x.co",password:"mala"}); ok(r.s===401,"login con clave mala → 401");
r=await post("/auth/login",{email:"a@x.co",password:"clave1234"}); ok(r.s===200 && r.b.token,"login correcto (email sin distinguir mayúsculas)");

r=await post("/expedientes",{numero:"EXP-1",cliente:"Cliente A",asunto:"Despido sin justa causa"},tA);
const expA=r.b.expediente.id; ok(r.s===200,"A crea expediente");
r=await post(`/expedientes/${expA}/fases`,{fase:"investigacion",datos:{contenido:"hechos"}},tA); ok(r.s===200,"A guarda fase");
r=await get(`/expedientes/${expA}/fases`); ok(r.s===401,"leer fases SIN sesión → 401");
r=await get(`/expedientes/${expA}/fases`,tB); ok(r.s===404,"B lee fases de A → 404");
r=await post(`/expedientes/${expA}/fases`,{fase:"investigacion",datos:{contenido:"hackeado"}},tB); ok(r.s===404,"B sobrescribe fase de A → 404");
r=await post(`/expedientes/${expA}/fases`,{fase:"cualquiera",datos:{x:1}},tA); ok(r.s===400,"fase inválida → 400");
for (const ruta of ["/ia/analisis","/ia/redaccion","/ia/revision","/ia/presentacion","/ia/chat"]) {
  r=await post(ruta,{expedienteId:expA,tipoDocumento:"tutela",documento:"x".repeat(50),pregunta:"hola"},tB);
  ok(r.s===404,`B usa ${ruta} sobre expediente de A → 404`);
}
r=await get(`/ia/chat?expedienteId=${expA}`,tB); ok(r.s===200 && r.b.mensajes.length===0,"B no ve el chat de A");
r=await post("/suscripcion",{plan_id:"premium"},tA); ok(r.s===410,"pago simulado eliminado → 410");
r=await post("/beta/canjear",{codigo:"IAB-TEST1-ABCDE",abogado_id:"x"}); ok(r.s===401,"canje beta sin sesión → 401");
r=await post("/suscripcion/crear",{plan:"pro"},tA);
ok(r.s===200 && r.b.checkout_url.includes("signature%3Aintegrity") && r.b.checkout_url.includes("amount-in-cents=4990000"),"crear pago → URL de Web Checkout firmada, $49.900");
const ref=r.b.suscripcion.referencia;

// Webhook
let wh=await fetch(B+"/wompi/webhook",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({event:"transaction.updated",data:{transaction:{reference:ref,status:"APPROVED",amount_in_cents:4990000,currency:"COP"}}})});
ok(wh.status===401,"webhook sin firma → 401");
const tx={id:"tx-1",status:"APPROVED",amount_in_cents:4990000,reference:ref,currency:"COP",payment_method_type:"CARD"};
const ts=1734000000;
const checksum=crypto.createHash("sha256").update(tx.id+tx.status+tx.amount_in_cents+ts+"secreto_eventos").digest("hex");
wh=await fetch(B+"/wompi/webhook",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({event:"transaction.updated",data:{transaction:tx},signature:{properties:["transaction.id","transaction.status","transaction.amount_in_cents"],checksum},timestamp:ts})});
ok(wh.status===200,"webhook firmado → 200");
r=await get("/auth/me",tA); ok(r.b.abogado.plan_id==="pro" && r.b.abogado.consultas_ia_limite===100,"tras pago aprobado A queda en pro (100 consultas)");
r=await get("/normas/search?q=despido",tA); ok(r.s===200,"búsqueda de normas responde ("+r.b.total_normas+" resultados en base vacía)");
r=await get("/normas/search?q=despido"); ok(r.s===401,"búsqueda sin sesión → 401");
r=await fetch(BASE+"/terminos"); ok(r.status===200,"página /terminos");
r=await fetch(BASE+"/privacidad"); ok(r.status===200,"página /privacidad");
for(let i=0;i<5;i++) await post("/auth/login",{email:"c@x.co",password:"mala"});
r=await post("/auth/login",{email:"c@x.co",password:"clave1234"}); ok(r.s===429,"5 intentos fallidos → cuenta bloqueada temporalmente");
