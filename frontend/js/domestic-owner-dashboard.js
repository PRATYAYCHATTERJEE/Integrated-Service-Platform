document.addEventListener("DOMContentLoaded", () => {
  const SESSION_KEY = "domesticOwnerSession";
  const raw = sessionStorage.getItem(SESSION_KEY) || localStorage.getItem(SESSION_KEY);
  let session;
  try { session = raw ? JSON.parse(raw) : null; } catch (_) { session = null; }
  const account = session && (session.account || session.owner);
  if (!session || !session.loggedIn || !session.token || !account || account.role !== "DOMESTIC_OWNER" || account.status !== "ACTIVE") {
    sessionStorage.removeItem(SESSION_KEY); localStorage.removeItem(SESSION_KEY);
    window.location.replace("domestic-login.html"); return;
  }
  const $ = id => document.getElementById(id);
  const text = (id, value, fallback = "Not provided") => { const node=$(id); if(node) node.textContent=value===null||value===undefined||String(value).trim()===""?fallback:String(value); };
  const label = value => value ? String(value).toLowerCase().split("_").map(w=>w.charAt(0).toUpperCase()+w.slice(1)).join(" ") : "Not provided";
  const initials = name => String(name||"Home Servant").trim().split(/\s+/).slice(0,2).map(w=>w[0]).join("").toUpperCase();
  const name=account.fullName||"Household Owner", avatar=initials(name);
  text("sidebarOwnerName",name); text("topbarOwnerName",name); text("welcomeName",name.trim().split(/\s+/)[0]);
  text("profileName",name); text("profileEmail",account.email); text("profilePhone",account.phone); text("profileDob",account.dateOfBirth);
  text("profileGender",label(account.gender)); text("profileHousehold",label(account.householdType)); text("profilePreferred",label(account.preferredWorker));
  text("profileWorkerTypes",account.workerTypes); text("profileRequirements",account.additionalRequirements);
  text("profileAddress",[account.address,account.city,account.state,account.pincode].filter(Boolean).join(", "));
  ["sidebarAvatar","topAvatar","profileAvatar"].forEach(id=>text(id,avatar,"HO"));
  text("todayDate",new Date().toLocaleDateString("en-IN",{weekday:"short",day:"2-digit",month:"short",year:"numeric"}));

  let workers=[], workersLoaded=false;
  const grid=$("workerGrid"), empty=$("workerEmpty"), serviceFilter=$("workerServiceFilter");
  function showSection(section) {
    document.querySelectorAll(".dashboard-view").forEach(view=>{const active=view.dataset.view===section;view.hidden=!active;view.classList.toggle("active",active);});
    document.querySelectorAll(".owner-nav .nav-link").forEach(link=>link.classList.toggle("active",link.dataset.section===section));
    $("ownerSidebar")?.classList.remove("open"); $("notificationPanel").hidden=true; $("notificationButton").setAttribute("aria-expanded","false");
    window.location.hash=section;
    if(section==="find-servant"&&!workersLoaded) loadWorkers();
  }
  document.querySelectorAll("[data-section]").forEach(link=>link.addEventListener("click",e=>{e.preventDefault();showSection(link.dataset.section);}));
  document.querySelectorAll("[data-go]").forEach(button=>button.addEventListener("click",()=>showSection(button.dataset.go)));
  $("profileShortcut")?.addEventListener("click",()=>showSection("profile"));
  const initial=window.location.hash.replace("#","");
  showSection(["overview","find-servant","my-servants","profile"].includes(initial)?initial:"overview");
  $("mobileMenu")?.addEventListener("click",()=>$("ownerSidebar").classList.toggle("open"));
  $("notificationButton")?.addEventListener("click",()=>{const panel=$("notificationPanel");panel.hidden=!panel.hidden;$("notificationButton").setAttribute("aria-expanded",String(!panel.hidden));});
  document.addEventListener("click",e=>{if(!e.target.closest(".notification-wrap")){$("notificationPanel").hidden=true;$("notificationButton").setAttribute("aria-expanded","false");}});
  $("ownerLogout")?.addEventListener("click",()=>{sessionStorage.removeItem(SESSION_KEY);localStorage.removeItem(SESSION_KEY);window.location.replace("domestic-login.html");});

  async function loadWorkers(){
    grid.replaceChildren();empty.hidden=true;text("workerResultsMeta","Loading approved domestic workers...");$("refreshWorkers").disabled=true;
    try{
      const response=await fetch("http://localhost:8080/api/domestic-help/workers/available",{headers:{Authorization:"Bearer "+session.token,Accept:"application/json"}});
      if(response.status===401||response.status===403) throw Error("Your session may have expired. Please sign in again.");
      if(!response.ok) throw Error("Unable to load approved workers (HTTP "+response.status+").");
      const data=await response.json();workers=Array.isArray(data)?data:[];workersLoaded=true;populateServices();renderWorkers();
    }catch(error){text("workerResultsMeta",error.message||"Could not connect to the server.");$("workerEmptyTitle").textContent="Unable to load workers";$("workerEmptyText").textContent="Check that Spring Boot is running, then refresh this section.";empty.hidden=false;}
    finally{$("refreshWorkers").disabled=false;}
  }
  function populateServices(){
    const selected=serviceFilter.value, services=[...new Set(workers.map(w=>w.primaryService).filter(Boolean))].sort();
    serviceFilter.replaceChildren(new Option("All services",""));services.forEach(s=>serviceFilter.add(new Option(label(s),s)));
    serviceFilter.value=services.includes(selected)?selected:"";
  }
  function renderWorkers(){
    const query=$("workerSearch").value.trim().toLowerCase(), selected=serviceFilter.value;
    const filtered=workers.filter(w=>[w.fullName,w.primaryService,w.additionalSkills,w.city,w.state].join(" ").toLowerCase().includes(query)&&(!selected||w.primaryService===selected));
    grid.replaceChildren();text("workerResultsMeta",filtered.length+(filtered.length===1?" approved worker found":" approved workers found"));
    if(!filtered.length){$("workerEmptyTitle").textContent=workers.length?"No workers match your search":"No approved workers yet";$("workerEmptyText").textContent=workers.length?"Try another name, location or service filter.":"Workers will appear here after the administrator approves their registration.";empty.hidden=false;return;}
    empty.hidden=true;
    filtered.forEach(worker=>{
      const card=document.createElement("article");card.className="worker-card";
      const top=document.createElement("div");top.className="worker-card-top";
      const avatarNode=document.createElement("div");avatarNode.className="worker-avatar";avatarNode.textContent=initials(worker.fullName);
      const status=document.createElement("span");status.className="worker-verified";status.textContent="✓ Approved";top.append(avatarNode,status);
      const title=document.createElement("h3");title.className="worker-name";title.textContent=worker.fullName||"Domestic Worker";
      const service=document.createElement("p");service.className="worker-service";service.textContent=label(worker.primaryService);
      const facts=document.createElement("div");facts.className="worker-facts";
      [[ "clock",worker.experienceYears===0?"Fresher":(worker.experienceYears+" years experience") ],
       [ "location-dot",[worker.city,worker.state].filter(Boolean).join(", ")||"Location not provided" ],
       [ "calendar-check",label(worker.availability) ]].forEach(([icon,value])=>{const span=document.createElement("span");const i=document.createElement("i");i.className="fa-solid fa-"+icon;span.append(i,document.createTextNode(" "+value));facts.append(span);});
      const skills=document.createElement("p");skills.className="worker-skills";skills.textContent=worker.additionalSkills?"Skills: "+worker.additionalSkills:"Additional skills not listed";
      card.append(top,title,service,facts,skills);grid.append(card);
    });
  }
  $("workerSearch")?.addEventListener("input",renderWorkers);serviceFilter?.addEventListener("change",renderWorkers);$("refreshWorkers")?.addEventListener("click",loadWorkers);
});