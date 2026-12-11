(() => {
 const $=id=>document.getElementById(id), cfg=window.GALLERY_CONFIG||{};
 const db=window.supabase?.createClient(cfg.supabaseUrl,cfg.supabasePublishableKey);
 const raw="https://raw.githubusercontent.com/joeldjambafils-cloud/Spoken-word-/main/";

 const defaults=[
  {id:"d1",title:"Avant la dissertation dans le Sankuru",description:"Mr. Joël DJAMBA fils avant la dissertation dans la province du Sankuru.",media_type:"image",direct:raw+"Screenshot_20260505-171908.jpg",category:"Parcours",date:"2026-05-05",alt:"Joël Djamba Fils devant un mur en briques dans le Sankuru."},
  {id:"d2",title:"À la découverte d'Ekondéwango",description:"Mr. Joël DJAMBA fils visite un village voisin de sa communauté nommé Ekondéwango.",media_type:"image",direct:raw+"Jo%C3%ABl%20.png",category:"Communauté",date:"",alt:"Joël Djamba Fils lors d'une visite à Ekondéwango."},
  {id:"d3",title:"Mon arrivée à l'ISAU",description:"L'arrivée de Mr. Joël DJAMBA fils à l'Institut supérieur d'architecture et d'urbanisme (ISAU), à Kinshasa.",media_type:"image",direct:raw+"IMG_20261112_064114_505.jpg",category:"Études",date:"2026-11-12",alt:"Joël Djamba Fils à l'ISAU à Kinshasa."},
  {id:"d4",title:"Une visite en famille",description:"Visite de Mr. Joël DJAMBA fils chez son grand frère.",media_type:"image",direct:raw+"IMG_20261030_170259_258.jpg",category:"Famille",date:"2026-10-30",alt:"Joël Djamba Fils lors d'une visite chez son grand frère."},
  {id:"d5",title:"Souvenirs des années précédentes",description:"Mr. Joël DJAMBA fils dans les années précédentes.",media_type:"image",direct:raw+"1768129793412.jpg",category:"Souvenirs",date:"",alt:"Photo d'archive de Joël Djamba fils."}
 ];

 let items=[...defaults],filter="all",searchQuery="";

 $("yearNow").textContent=new Date().getFullYear();

 const escape=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const url=x=>x.direct||db.storage.from("gallery-media").getPublicUrl(x.storage_path).data.publicUrl;
 const date=x=>x?new Intl.DateTimeFormat("fr-FR",{day:"numeric",month:"long",year:"numeric"}).format(new Date(x+"T12:00:00")):"";
 const media=x=>x.media_type==="video"?`<video src="${escape(url(x))}" controls preload="metadata"></video>`:`<img src="${escape(url(x))}" alt="${escape(x.alt_text||x.alt||x.title)}" loading="lazy">`;

 // CORRECTION : fermeture complète du lecteur et réactivation du défilement
 function closeViewer(){
  const viewer=$("viewer");
  const content=$("viewerContent");

  if(content){
   content.querySelectorAll("video").forEach(v=>{
    v.pause();
   });
  }

  viewer.hidden=true;
  document.body.classList.remove("locked");
  document.documentElement.classList.remove("locked");
 }

 // Recherche flottante
 const searchStyle=document.createElement("style");
 searchStyle.textContent=`
 #floatingSearch{position:fixed;top:18px;left:18px;z-index:9998;width:48px;height:48px;border:1px solid #ffffff55;border-radius:50%;background:#101b35eF;color:white;font-size:23px;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 5px 22px #0005;backdrop-filter:blur(12px)}
 #searchOverlay{position:fixed;inset:0;z-index:9999;background:#071126ed;backdrop-filter:blur(18px);display:none;align-items:flex-start;justify-content:center;padding:90px 18px 25px;overflow-y:auto}
 #searchOverlay.open{display:flex}
 #searchBox{width:100%;max-width:680px;color:white}
 #searchTop{display:flex;align-items:center;justify-content:space-between;margin-bottom:22px}
 #searchTop h2{font-size:27px;margin:0;color:white}
 #closeSearch{background:#ffffff20;color:white;border:1px solid #ffffff40;border-radius:50%;width:42px;height:42px;font-size:25px;cursor:pointer}
 #searchInput{width:100%;box-sizing:border-box;padding:17px 20px;border-radius:15px;border:1px solid #ffffff55;background:#ffffff15;color:white;font-size:16px;outline:none}
 #searchInput::placeholder{color:#c4c9d5}
 #searchHint{color:#b9c2d3;font-size:13px;margin:12px 2px 20px}
 #searchResults{display:grid;gap:12px}
 .search-result{display:flex;gap:13px;align-items:center;padding:10px;border:1px solid #ffffff25;background:#ffffff10;border-radius:13px;cursor:pointer;color:white}
 .search-result img,.search-result video{width:85px;height:75px;object-fit:cover;border-radius:9px;flex-shrink:0}
 .search-result strong{display:block;font-size:14px;margin-bottom:6px}
 .search-result small{color:#c3cada}
 #searchEmpty{color:#e1e5ee;text-align:center;padding:25px 5px}
 @media(max-width:600px){#floatingSearch{top:12px;left:12px;width:44px;height:44px}#searchOverlay{padding-top:75px}}
 `;
 document.head.appendChild(searchStyle);

 const searchButton=document.createElement("button");
 searchButton.id="floatingSearch";
 searchButton.type="button";
 searchButton.setAttribute("aria-label","Rechercher dans la galerie");
 searchButton.innerHTML="⌕";
 document.body.appendChild(searchButton);

 const overlay=document.createElement("div");
 overlay.id="searchOverlay";
 overlay.innerHTML=`
  <div id="searchBox">
   <div id="searchTop"><h2>Recherche</h2><button id="closeSearch" type="button">×</button></div>
   <input id="searchInput" type="search" placeholder="Rechercher une photo ou une vidéo..." autocomplete="off">
   <p id="searchHint">Recherchez par titre, lieu, catégorie, description ou date.</p>
   <div id="searchResults"><p id="searchEmpty">Commencez à écrire pour rechercher un média.</p></div>
  </div>`;
 document.body.appendChild(overlay);

 const openSearch=()=>{
  overlay.classList.add("open");
  $("searchInput").focus();
 };

 const closeSearch=()=>{
  overlay.classList.remove("open");
  $("searchInput").value="";
  searchQuery="";
  $("searchResults").innerHTML='<p id="searchEmpty">Commencez à écrire pour rechercher un média.</p>';
 };

 searchButton.onclick=openSearch;
 $("closeSearch").onclick=closeSearch;
 overlay.addEventListener("click",e=>{if(e.target===overlay)closeSearch()});

 document.addEventListener("keydown",e=>{
  if(e.key==="Escape")closeSearch();
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"){
   e.preventDefault();
   openSearch();
  }
 });

 function searchMedia(query){
  const q=query.trim().toLocaleLowerCase("fr");

  if(!q){
   $("searchResults").innerHTML='<p id="searchEmpty">Commencez à écrire pour rechercher un média.</p>';
   return;
  }

  const results=items.filter(x=>{
   const fields=[x.title,x.description,x.category,x.location,x.taken_at,x.date,x.published_at,x.created_at,x.media_type,x.alt,x.alt_text];
   return fields.some(v=>String(v||"").toLocaleLowerCase("fr").includes(q));
  });

  $("searchResults").innerHTML=results.length?results.map(x=>`
   <div class="search-result" data-result="${escape(x.id)}">
    ${x.media_type==="video"?`<video src="${escape(url(x))}" muted preload="metadata"></video>`:`<img src="${escape(url(x))}" alt="">`}
    <div><strong>${escape(x.title)}</strong><small>${escape(x.category||"Archive")} · ${escape(x.location||"")} · ${escape(date(x.taken_at||x.date||x.published_at))}</small></div>
   </div>`).join(""):'<p id="searchEmpty">Aucun média trouvé. Essayez un autre mot.</p>';

  $("searchResults").querySelectorAll(".search-result").forEach(el=>{
   el.onclick=()=>{
    const x=items.find(a=>String(a.id)===el.dataset.result);
    if(!x)return;

    closeSearch();
    $("viewerContent").innerHTML=media(x);
    $("viewerCaption").innerHTML=`<h3>${escape(x.title)}</h3><p>${escape(x.description||"")}</p>`;
    $("viewer").hidden=false;
    document.body.classList.add("locked");
   };
  });
 }

 $("searchInput").addEventListener("input",e=>searchMedia(e.target.value));

 function render(list=items){
  const q=searchQuery.toLocaleLowerCase("fr").trim();

  const filtered=list.filter(x=>{
   const typeOK=filter==="all"||x.media_type===filter;
   const text=[x.title,x.description,x.category,x.location,x.taken_at,x.date,x.published_at,x.created_at,x.media_type,x.alt,x.alt_text].join(" ").toLocaleLowerCase("fr");
   return typeOK&&(!q||text.includes(q));
  });

  $("galleryGrid").innerHTML=filtered.map(x=>`<article class="gallery-card" data-id="${escape(x.id)}"><div class="media-frame">${media(x)}<span class="media-type">${x.media_type==="video"?"VIDÉO":"PHOTO"}</span></div><div class="card-meta"><span>${escape(x.category||"ARCHIVE")}</span><span>${escape(date(x.taken_at||x.date||x.published_at))}</span></div><h3>${escape(x.title)}</h3><p>${escape(x.description||"")}</p></article>`).join("");

  $("emptyState").hidden=filtered.length>0;
  $("emptyState").textContent=q?"Aucun média ne correspond à votre recherche.":"Aucun média publié pour le moment.";

  $("galleryGrid").querySelectorAll(".gallery-card").forEach(c=>c.addEventListener("click",()=>{
   let x=items.find(a=>String(a.id)===c.dataset.id);
   if(!x)return;

   $("viewerContent").innerHTML=media(x);
   $("viewerCaption").innerHTML=`<h3>${escape(x.title)}</h3><p>${escape(x.description||"")}</p>`;
   $("viewer").hidden=false;
   document.body.classList.add("locked");
  }));

  renderArchives();
 }

 function renderArchives(){
  const years={};

  items.forEach(x=>{
   let y=(x.taken_at||x.date||x.published_at||x.created_at||"").slice(0,4);
   if(y)years[y]=(years[y]||0)+1;
  });

  $("archiveList").innerHTML=Object.keys(years).sort().reverse().map(y=>`<div class="archive-year"><strong>${y}</strong><span>${years[y]} média(s)</span><button data-y="${y}">Voir ↗</button></div>`).join("")||"<p class='muted'>Les archives apparaîtront ici.</p>";

  $("archiveList").querySelectorAll("button").forEach(b=>b.onclick=()=>{
   searchQuery="";
   render(items.filter(x=>(x.taken_at||x.date||x.published_at||x.created_at||"").startsWith(b.dataset.y)));
   $("galerie").scrollIntoView({behavior:"smooth"});
  });
 }

 async function loadPublic(){
  if(!db){
   $("galleryGrid").innerHTML="<p>Configuration Supabase manquante.</p>";
   return;
  }

  const {data,error}=await db.from("gallery_items").select("*").eq("is_published",true).order("created_at",{ascending:false});
  if(error)console.warn(error);

  items=[...(data||[]),...defaults];
  render();
 }

 async function admin(user){
  let {data}=await db.from("gallery_admins").select("user_id").eq("user_id",user.id).maybeSingle();
  return !!data;
 }

 function msg(id,t){
  $(id).textContent=t;
 }

 async function loadAdmin(){
  const {data,error}=await db.from("gallery_items").select("*").order("created_at",{ascending:false});

  if(error){
   msg("adminItems",error.message);
   return;
  }

  $("adminItems").innerHTML=(data||[]).map(x=>`<div class="admin-item"><div class="admin-thumb">${media(x)}</div><div class="admin-item-info"><b>${escape(x.title)}</b><small>${x.is_published?"Publié":"Brouillon"}</small></div><button class="edit-btn" data-id="${x.id}">Modifier</button><button class="delete-btn" data-id="${x.id}" data-path="${escape(x.storage_path)}">Supprimer</button></div>`).join("")||"<p class='muted'>Aucun média.</p>";

  $("adminItems").querySelectorAll(".edit-btn").forEach(b=>b.onclick=async()=>{
   const x=data.find(v=>v.id===b.dataset.id);
   if(!x)return;

   const title=prompt("Titre du média :",x.title);
   if(title===null)return;

   const description=prompt("Description :",x.description||"");
   if(description===null)return;

   const category=prompt("Catégorie :",x.category||"");
   if(category===null)return;

   const location=prompt("Lieu :",x.location||"");
   if(location===null)return;

   const {error}=await db.from("gallery_items").update({
    title:title.trim(),
    description:description.trim(),
    category:category.trim()||null,
    location:location.trim()||null,
    updated_at:new Date().toISOString()
   }).eq("id",x.id);

   if(error){
    notify(error.message);
    return;
   }

   notify("Informations modifiées.");
   await loadAdmin();
   await loadPublic();
  });

  $("adminItems").querySelectorAll(".delete-btn").forEach(b=>b.onclick=async()=>{
   if(!confirm("Supprimer ce média ?"))return;

   let {error}=await db.from("gallery_items").delete().eq("id",b.dataset.id);

   if(error){
    notify(error.message);
    return;
   }

   await db.storage.from("gallery-media").remove([b.dataset.path]);
   await loadAdmin();
   await loadPublic();
  });
 }

 function notify(t){
  $("toast").textContent=t;
  $("toast").classList.add("show");
  setTimeout(()=>$("toast").classList.remove("show"),3000);
 }

 $("adminOpen").onclick=()=>$("loginModal").hidden=false;

 document.querySelectorAll("[data-close='login']").forEach(x=>x.onclick=()=>$("loginModal").hidden=true);

 $("adminClose").onclick=()=>$("adminPanel").hidden=true;

 // CORRECTION : toutes les fermetures du lecteur passent par closeViewer()
 $("viewerClose").onclick=closeViewer;

 $("viewer").onclick=e=>{
  if(e.target===$("viewer"))closeViewer();
 };

 document.addEventListener("keydown",e=>{
  if(e.key==="Escape"){
   closeViewer();
   $("loginModal").hidden=true;
  }
 });

 document.querySelectorAll(".filter").forEach(b=>b.onclick=()=>{
  document.querySelectorAll(".filter").forEach(x=>x.classList.remove("active"));
  b.classList.add("active");
  filter=b.dataset.filter;
  render();
 });

 $("loginForm").onsubmit=async e=>{
  e.preventDefault();
  msg("loginMessage","Connexion…");

  let {data,error}=await db.auth.signInWithPassword({
   email:$("email").value.trim(),
   password:$("password").value
  });

  if(error){
   msg("loginMessage",error.message);
   return;
  }

  if(!(await admin(data.user))){
   await db.auth.signOut();
   msg("loginMessage","Ce compte n'est pas administrateur.");
   return;
  }

  $("loginModal").hidden=true;
  $("adminPanel").hidden=false;
  await loadAdmin();
 };

 $("logoutBtn").onclick=async()=>{
  await db.auth.signOut();
  $("adminPanel").hidden=true;
  notify("Déconnexion effectuée.");
 };

 $("refreshBtn").onclick=loadAdmin;

 $("uploadForm").onsubmit=async e=>{
  e.preventDefault();

  let f=$("mediaFile").files[0];
  if(!f)return;

  if(f.size>50*1024*1024){
   msg("uploadMessage","Maximum 50 Mo.");
   return;
  }

  msg("uploadMessage","Téléversement en cours…");

  let {data:{user}}=await db.auth.getUser();

  if(!user||!(await admin(user))){
   msg("uploadMessage","Session administrateur invalide.");
   return;
  }

  let ext=(f.name.split(".").pop()||"jpg").toLowerCase().replace(/[^a-z0-9]/g,"");
  let path=`${new Date().getFullYear()}/${crypto.randomUUID()}.${ext}`;

  let up=await db.storage.from("gallery-media").upload(path,f,{contentType:f.type});

  if(up.error){
   msg("uploadMessage",up.error.message);
   return;
  }

  let title=$("mediaTitle").value.trim();

  let row={
   title,
   slug:title.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-")+"-"+Date.now(),
   description:$("mediaDescription").value.trim(),
   media_type:f.type.startsWith("video/")?"video":"image",
   storage_path:path,
   alt_text:$("mediaAlt").value.trim()||title,
   category:$("mediaCategory").value.trim()||null,
   location:$("mediaLocation").value.trim()||null,
   taken_at:$("takenAt").value||null,
   is_published:true,
   is_featured:$("featured").checked,
   created_by:user.id
  };

  let ins=await db.from("gallery_items").insert(row);

  if(ins.error){
   await db.storage.from("gallery-media").remove([path]);
   msg("uploadMessage",ins.error.message);
   return;
  }

  msg("uploadMessage","Média publié.");
  $("uploadForm").reset();

  await loadAdmin();
  await loadPublic();
 };

 // Introduction animée
 const splash=$("introSplash"),enter=$("enterSite");

 const quotes=[
  "La détermination transforme les rêves en projets.",
  "Chaque grand ouvrage commence par une vision.",
  "Apprendre aujourd'hui pour bâtir utile demain.",
  "L'architecture donne forme à nos idées et à nos communautés."
 ];

 let qi=0;

 let qt=setInterval(()=>{
  qi=(qi+1)%quotes.length;
  $("splashQuote").style.opacity=0;

  setTimeout(()=>{
   $("splashQuote").textContent=quotes[qi];
   $("splashQuote").style.opacity=1;
  },200);
 },950);

 const leave=()=>{
  if(splash.classList.contains("leaving"))return;

  splash.classList.add("leaving");
  clearInterval(qt);

  setTimeout(()=>splash.remove(),750);
 };

 setTimeout(()=>enter.classList.add("visible"),3000);
 setTimeout(leave,4000);
 enter.onclick=leave;

 // Diaporama de couverture
 const slides=[...document.querySelectorAll(".hero-slide")];
 let si=0;

 if(slides.length>1)setInterval(()=>{
  slides[si].classList.remove("active");
  si=(si+1)%slides.length;
  slides[si].classList.add("active");
 },5000);

 loadPublic();

 db?.auth.getSession().then(async({data})=>{
  if(data.session&&await admin(data.session.user)){
   $("adminPanel").hidden=false;
   loadAdmin();
  }
 });
})();
   
