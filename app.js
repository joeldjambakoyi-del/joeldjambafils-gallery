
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

 let items=[...defaults],filter="all",timer;

 $("yearNow").textContent=new Date().getFullYear();

 const escape=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const url=x=>x.direct||db.storage.from("gallery-media").getPublicUrl(x.storage_path).data.publicUrl;
 const date=x=>x?new Intl.DateTimeFormat("fr-FR",{day:"numeric",month:"long",year:"numeric"}).format(new Date(x+"T12:00:00")):"";
 const media=x=>x.media_type==="video"?`<video src="${escape(url(x))}" controls preload="metadata"></video>`:`<img src="${escape(url(x))}" alt="${escape(x.alt_text||x.alt||x.title)}" loading="lazy">`;

 function render(list=items){
  const shown=list.filter(x=>filter==="all"||x.media_type===filter);
  $("galleryGrid").innerHTML=shown.map(x=>`<article class="gallery-card" data-id="${escape(x.id)}"><div class="media-frame">${media(x)}<span class="media-type">${x.media_type==="video"?"VIDÉO":"PHOTO"}</span></div><div class="card-meta"><span>${escape(x.category||"ARCHIVE")}</span><span>${escape(date(x.taken_at||x.date||x.published_at))}</span></div><h3>${escape(x.title)}</h3><p>${escape(x.description||"")}</p></article>`).join("");
  $("emptyState").hidden=shown.length>0;

  $("galleryGrid").querySelectorAll(".gallery-card").forEach(c=>c.addEventListener("click",()=>{
   let x=items.find(a=>a.id===c.dataset.id);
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
   render(items.filter(x=>(x.taken_at||x.date||x.published_at||x.created_at||"").startsWith(b.dataset.y)));
   $("galerie").scrollIntoView({behavior:"smooth"});
  });
 }

 async function loadPublic(){
  if(!db){
   $("galleryGrid").innerHTML="<p>Configuration Supabase manquante.</p>";
   return;
  }

  const {data,error}=await db.from("gallery_items")
   .select("*")
   .eq("is_published",true)
   .order("created_at",{ascending:false});

  if(error)console.warn(error);

  // Les médias administrateur d'abord, du plus récent au plus ancien.
  // Les cinq photos initiales restent toujours à la fin.
  items=[...(data||[]),...defaults];

  render();
 }

 async function admin(user){
  let {data}=await db.from("gallery_admins").select("user_id").eq("user_id",user.id).maybeSingle();
  return !!data;
 }

 function msg(id,t){$(id).textContent=t}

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
 $("viewerClose").onclick=()=>$("viewer").hidden=true;
 $("viewer").onclick=e=>{if(e.target===$("viewer"))$("viewer").hidden=true};

 document.addEventListener("keydown",e=>{
  if(e.key==="Escape"){
   $("viewer").hidden=true;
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

 // Introduction animée.
 const splash=$("introSplash");
 const enter=$("enterSite");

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

 // Défilement des images de couverture.
 const slides=[...document.querySelectorAll(".hero-slide")];
 let si=0;

 setInterval(()=>{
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
   
