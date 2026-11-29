import { createServer } from "node:http";
import { readFile, writeFile, rename } from "node:fs/promises";
import { randomBytes } from "node:crypto";
import { fileURLToPath } from "node:url";
import { validateEvents } from "../src/lib/event-data.js";

const port = Number(process.env.SCHEDULE_PORT || 4174);
const host = "127.0.0.1";
const origin = `http://${host}:${port}`;
const file = fileURLToPath(
  new URL("../public/data/events.json", import.meta.url),
);
const token = randomBytes(24).toString("hex");
const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Schedule editor · Strings of Hope</title>
<style nonce="${token}">
*{box-sizing:border-box}body{margin:0;background:#f6f5ee;color:#193e34;font-family:Arial,sans-serif}header{padding:36px max(24px,calc((100vw - 1120px)/2));background:#193e34;color:white}header p{color:#d4ded7;max-width:700px;line-height:1.6}h1{font:42px Georgia,serif;margin:12px 0}main{max-width:1168px;margin:auto;padding:32px 24px 90px}.toolbar{display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin-bottom:24px}button{border:1px solid #193e34;border-radius:24px;background:#193e34;color:white;font:inherit;padding:12px 20px;cursor:pointer}button.secondary{background:transparent;color:#193e34}button.delete{background:#fff;color:#922b25;border-color:#e5cec9;padding:8px 14px}button:disabled{opacity:.5;cursor:wait}button:focus-visible,input:focus-visible,select:focus-visible,textarea:focus-visible{outline:3px solid #c88a32;outline-offset:3px}#status{line-height:1.5;flex:1;min-width:250px;font-size:14px}.event{background:white;border:1px solid #dce2d8;border-radius:16px;padding:24px;margin:18px 0}.event-head{display:flex;justify-content:space-between;gap:16px;align-items:center;margin-bottom:20px}.event-head h2{font:26px Georgia,serif;margin:0}.fields{display:grid;grid-template-columns:repeat(3,1fr);gap:20px}label{display:grid;gap:8px;font-size:14px;font-weight:600}.wide{grid-column:1/-1}input,select,textarea{width:100%;border:1px solid #cbd3ca;border-radius:8px;padding:12px;color:#193e34;background:#fafbf8;font:16px Arial,sans-serif}textarea{resize:vertical;min-height:90px}.checks{display:flex;gap:24px;flex-wrap:wrap;margin-top:20px}.checks label{display:flex;align-items:center;font-weight:400}.checks input{width:18px;height:18px;accent-color:#193e34}small{font-weight:400;color:#586a60;line-height:1.4}.note{background:#eee9dc;padding:14px 18px;border-radius:10px;line-height:1.5;font-size:14px}footer{font-size:13px;margin-top:24px;color:#586a60}@media(max-width:650px){.fields{grid-template-columns:1fr}.wide{grid-column:auto}.event{padding:20px}h1{font-size:34px}}
</style></head><body>
<header><span>STRINGS OF HOPE / LOCAL TOOLS</span><h1>A little planning. A lot of music.</h1><p>Add lessons, performances, and community gatherings. Save your changes here, then rebuild and publish the website to share them.</p></header>
<main><div class="toolbar"><button id="add" type="button">+ Add an event</button><button id="save" type="button">Save schedule</button><p id="status" role="status" aria-live="polite">Loading your schedule…</p></div>
<p class="note">This editor runs only on your computer. All times use Eastern Time (America/New_York). Leave dates, times, locations, or descriptions empty when they are not set; the website displays “--”. Calendar downloads appear once a date and both times are entered. Rebuild and deploy to update the published website.</p>
<form id="events" aria-label="Event schedule"></form><footer>Source: public/data/events.json · Press Ctrl+C in your terminal to stop this editor.</footer></main>
<script nonce="${token}">
const token=${JSON.stringify(token)};
let events=[], dirty=false;
const form=document.querySelector('#events'), status=document.querySelector('#status'), save=document.querySelector('#save'), add=document.querySelector('#add');
const make=(tag,props={})=>Object.assign(document.createElement(tag),props);
function changed(){dirty=true;status.textContent='You have unsaved changes.'}
function field(parent,event,key,label,type='text'){
  const wrap=make('label',{textContent:label});
  if(key==='description'||key==='title')wrap.className='wide';
  let input;
  if(key==='category'){
    input=make('select');
    ['Lessons','Performances','Community'].forEach(value=>input.append(make('option',{value,textContent:value})));
  }else input=make(key==='description'?'textarea':'input',{type});
  input.value=event[key]||'';input.required=['id','title','category'].includes(key);
  input.maxLength=key==='description'?4000:240;
  if(key==='id'){input.pattern='[a-z0-9][a-z0-9-]{0,119}';input.maxLength=120;}
  input.addEventListener('input',()=>{event[key]=input.value;changed()});
  wrap.append(input);
  if(key==='id')wrap.append(make('small',{textContent:'Unique identifier, for example: spring-concert. Keep it stable after publishing.'}));
  if(!input.required)wrap.append(make('small',{textContent:'Optional. Leave empty to display --.'}));
  parent.append(wrap);
}
function render(){
  form.replaceChildren();
  events.forEach((event,index)=>{
    const card=make('section',{className:'event'}), head=make('div',{className:'event-head'});
    head.append(make('h2',{textContent:'Event '+(index+1)}));
    const remove=make('button',{type:'button',className:'delete',textContent:'Remove',ariaLabel:'Remove '+(event.title||'event '+(index+1))});
    remove.addEventListener('click',()=>{if(confirm('Remove “'+(event.title||'this event')+'” from the schedule?')){events.splice(index,1);changed();render()}});
    head.append(remove);card.append(head);
    const fields=make('div',{className:'fields'});
    field(fields,event,'title','Event title');field(fields,event,'id','Event ID');field(fields,event,'category','Category');field(fields,event,'date','Date','date');
    field(fields,event,'startTime','Starts (Eastern Time)','time');field(fields,event,'endTime','Ends (Eastern Time)','time');field(fields,event,'location','Location');
    field(fields,event,'description','Description');card.append(fields);
    const checks=make('div',{className:'checks'});
    [['featured','Featured event']].forEach(([key,text])=>{
      const label=make('label'),input=make('input',{type:'checkbox',checked:event[key]});
      input.addEventListener('change',()=>{event[key]=input.checked;changed()});
      label.append(input,document.createTextNode(text));checks.append(label);
    });
    card.append(checks);form.append(card);
  });
  if(!events.length)form.append(make('p',{textContent:'Your schedule is empty. Add an event to get started.'}));
}
add.addEventListener('click',()=>{
  events.push({id:'event-'+Date.now(),title:'',category:'Lessons',date:null,startTime:null,endTime:null,timeZone:'America/New_York',location:null,description:null,featured:false});
  changed();render();form.lastElementChild.querySelector('input').focus();
});
form.addEventListener('submit',e=>e.preventDefault());
save.addEventListener('click',async()=>{
  if(!form.reportValidity())return;
  save.disabled=true;add.disabled=true;status.textContent='Saving…';
  try{
    const response=await fetch('/api/events',{method:'PUT',headers:{'Content-Type':'application/json','X-Schedule-Token':token},body:JSON.stringify(events)});
    const result=await response.json();
    if(!response.ok)throw new Error(result.error||'Could not save.');
    events=result.events;dirty=false;render();status.textContent='Schedule saved. Rebuild and publish your site when you are ready.';
  }catch(error){status.textContent=error.message}
  finally{save.disabled=false;add.disabled=false}
});
window.addEventListener('beforeunload',event=>{if(dirty){event.preventDefault();event.returnValue=''}});
fetch('/api/events').then(async response=>{const result=await response.json();if(!response.ok)throw new Error(result.error||'Could not load schedule.');events=result;render();status.textContent='Ready. '+events.length+' events in your schedule.'}).catch(error=>{status.textContent=error.message;save.disabled=true;add.disabled=true});
</script></body></html>`;

function respond(response, status, content, type = "application/json") {
  response.writeHead(status, {
    "Content-Type": `${type}; charset=utf-8`,
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Content-Security-Policy": `default-src 'none'; script-src 'nonce-${token}'; style-src 'nonce-${token}'; connect-src 'self'; form-action 'none'; base-uri 'none'; frame-ancestors 'none'`,
  });
  response.end(type === "application/json" ? JSON.stringify(content) : content);
}

let saving = false;
const server = createServer(async (request, response) => {
  try {
    if (request.headers.host !== `${host}:${port}`)
      return respond(response, 403, { error: `Open the editor at ${origin}.` });
    if (request.method === "GET" && request.url === "/")
      return respond(response, 200, html, "text/html");
    if (request.method === "GET" && request.url === "/api/events")
      return respond(
        response,
        200,
        validateEvents(JSON.parse(await readFile(file, "utf8"))),
      );
    if (request.method === "PUT" && request.url === "/api/events") {
      if (
        request.headers.origin !== origin ||
        request.headers["x-schedule-token"] !== token
      )
        return respond(response, 403, {
          error: "Reopen the local schedule editor to save your changes.",
        });
      if (!request.headers["content-type"]?.startsWith("application/json"))
        return respond(response, 415, { error: "Use application/json." });
      if (saving)
        return respond(response, 409, {
          error: "Another save is in progress. Please try again.",
        });
      saving = true;
      try {
        let body = "";
        for await (const chunk of request) {
          body += chunk;
          if (Buffer.byteLength(body) > 256_000)
            return respond(response, 413, { error: "Schedule is too large." });
        }
        const events = validateEvents(JSON.parse(body));
        const temporary = `${file}.${randomBytes(6).toString("hex")}.tmp`;
        await writeFile(temporary, `${JSON.stringify(events, null, 2)}\n`, {
          flag: "wx",
        });
        await rename(temporary, file);
        return respond(response, 200, { events });
      } finally {
        saving = false;
      }
    }
    return respond(response, 404, { error: "Not found." });
  } catch (error) {
    return respond(response, error.code ? 500 : 400, {
      error: error.code
        ? "Could not read or save the schedule file. Check the terminal and file permissions."
        : error.message,
    });
  }
});
server.on("error", (error) => {
  console.error(
    error.code === "EADDRINUSE"
      ? `Port ${port} is in use. Run with SCHEDULE_PORT=4175 npm run schedule to choose another port.`
      : error.message,
  );
  process.exitCode = 1;
});
server.listen(port, host, () =>
  console.log(
    `Strings of Hope schedule editor: ${origin}\nChanges save to public/data/events.json. Press Ctrl+C to stop.`,
  ),
);
