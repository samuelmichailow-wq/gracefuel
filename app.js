// GraceFuel 91.3 - Storage integration
import {
  readLocalState,
  normalizeState,
  initializeStorage,
  saveAccountState,
  waitForStorage
} from './storage.js';
import {dashboardText,navigation,dailyCard,dashboard} from './dashboard.js';
import {bibleReader,bibleText,connectBibleAccount,closeBibleOverlays,importPreviousBibleData} from './bible.js';
import {prayerJournal} from './prayer.js';
import {training} from './training.js';
import {firebaseConfig} from './config.js';
const langs=['de','en','ru','es','fr','pt'];
const words={de:['Heute','Ernährung','Glaube','Statistik','Einstellungen','Konto','Speichern','Lebensmittel','Ziele','Dankbarkeit','Gebet','Löschen','E-Mail','Passwort','Registrieren','Anmelden','Abmelden','Passwort zurücksetzen','Konto löschen','Name','Menge (g)','Barcode suchen','Favoriten','Andacht'],en:['Today','Nutrition','Faith','Statistics','Settings','Account','Save','Food','Goals','Gratitude','Prayer','Delete','Email','Password','Register','Sign in','Sign out','Reset password','Delete account','Name','Amount (g)','Find barcode','Favorites','Devotional'],ru:['Сегодня','Питание','Вера','Статистика','Настройки','Аккаунт','Сохранить','Продукт','Цели','Благодарность','Молитва','Удалить','Почта','Пароль','Регистрация','Войти','Выйти','Сбросить пароль','Удалить аккаунт','Название','Количество (г)','Поиск штрихкода','Избранное','Размышление'],es:['Hoy','Nutrición','Fe','Estadísticas','Ajustes','Cuenta','Guardar','Alimento','Metas','Gratitud','Oración','Eliminar','Correo','Contraseña','Registro','Entrar','Salir','Restablecer contraseña','Eliminar cuenta','Nombre','Cantidad (g)','Buscar código','Favoritos','Devocional'],fr:['Aujourd’hui','Nutrition','Foi','Statistiques','Réglages','Compte','Enregistrer','Aliment','Objectifs','Gratitude','Prière','Supprimer','Courriel','Mot de passe','Inscription','Connexion','Déconnexion','Réinitialiser','Supprimer le compte','Nom','Quantité (g)','Chercher code-barres','Favoris','Méditation'],pt:['Hoje','Nutrição','Fé','Estatísticas','Configurações','Conta','Salvar','Alimento','Metas','Gratidão','Oração','Excluir','Email','Senha','Cadastro','Entrar','Sair','Redefinir senha','Excluir conta','Nome','Quantidade (g)','Buscar código','Favoritos','Devocional']};
const faith={de:['Gott gibt uns unser tägliches Brot.','Empfangt Gottes Gaben mit Dankbarkeit.','Dank sei Gott für seine Güte.','Herr, danke für dieses Essen und deine Fürsorge. Amen.','Nimm dir heute Zeit, Gottes Versorgung bewusst wahrzunehmen.'],en:['God gives us our daily bread.','Receive God’s gifts with gratitude.','Give thanks to God for his goodness.','Lord, thank you for this food and your care. Amen.','Take time today to notice God’s provision.'],ru:['Бог даёт нам хлеб насущный.','Принимайте Божьи дары с благодарностью.','Благодарите Бога за Его благость.','Господи, спасибо за эту пищу и заботу. Аминь.','Заметь сегодня Божью заботу.'],es:['Dios nos da el pan de cada día.','Recibe los dones de Dios con gratitud.','Da gracias a Dios por su bondad.','Señor, gracias por esta comida y tu cuidado. Amén.','Reconoce hoy la provisión de Dios.'],fr:['Dieu nous donne notre pain quotidien.','Recevez les dons de Dieu avec gratitude.','Remerciez Dieu pour sa bonté.','Seigneur, merci pour ce repas et tes soins. Amen.','Prends le temps de reconnaître les dons de Dieu.'],pt:['Deus nos dá o pão de cada dia.','Receba os dons de Deus com gratidão.','Agradeça a Deus por sua bondade.','Senhor, obrigado por este alimento e teu cuidado. Amém.','Reconheça hoje o cuidado de Deus.']};
const metrics=['kcal','protein','carbs','fat','sugar','fiber','water','salt','creatine','weight'];const units=['kcal','g','g','g','g','g','ml','g','g','kg'];const labels={de:['Kalorien','Protein','Kohlenhydrate','Fett','Zucker','Ballaststoffe','Wasser','Salz','Kreatin','Gewicht'],en:['Calories','Protein','Carbs','Fat','Sugar','Fiber','Water','Salt','Creatine','Weight'],ru:['Калории','Белок','Углеводы','Жиры','Сахар','Клетчатка','Вода','Соль','Креатин','Вес'],es:['Calorías','Proteína','Carbohidratos','Grasa','Azúcar','Fibra','Agua','Sal','Creatina','Peso'],fr:['Calories','Protéines','Glucides','Lipides','Sucre','Fibres','Eau','Sel','Créatine','Poids'],pt:['Calorias','Proteína','Carboidratos','Gordura','Açúcar','Fibra','Água','Sal','Creatina','Peso']};
const $=s=>document.querySelector(s), esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));const fresh=()=>({lang:'de',goals:{kcal:2000,protein:100,carbs:250,fat:70,water:2000},entries:[],journal:[],favorites:[]});let state=readLocalState('gf-guest',fresh),page=0,user=null,api=null,deleting=false;const t=i=>words[state.lang][i], day=()=>new Date().toLocaleDateString('sv-SE'), idx=()=>Math.floor(Date.now()/86400000)%3, refs=['Matthew 6:11','1 Timothy 4:4–5','Psalm 107:1'];const msg=s=>$('#status').textContent=s;async function save(){
 if(deleting||!accountReady)return;
 const current=state;
 const uid=user?.uid||null;
 const generation=authGeneration;
 const valid=()=>state===current&&generation===authGeneration&&!deleting&&bibleReady()&&uid===(user?.uid||null);
 if(!valid())return;
 try{
 await saveAccountState({state:current,uid,api,valid});
 }catch(e){
 if(valid())msg(e.message);
 }
}const total=(k,d)=>{let a=state.entries.filter(e=>e.date===d);return k==='weight'?(a.filter(e=>e.values[k]>0).at(-1)?.values[k]||0):a.reduce((s,e)=>s+(e.values[k]||0),0)};const name=k=>labels[state.lang][metrics.indexOf(k)]||k;const unit=k=>units[metrics.indexOf(k)]||'g';function overview(d){return Object.entries(state.goals).map(([k,g])=>`<article>${esc(name(k))}: ${total(k,d).toFixed(1)} / ${g} ${unit(k)}<progress max="${g||1}" value="${total(k,d)}"></progress></article>`).join('')}
let accountReady=!firebaseConfig, authGeneration=0;
initializeStorage(state);
const tr=training({get:()=>state,save,esc,root:()=>document.querySelector('#training-root')});
function render(){document.documentElement.lang=state.lang;$('#verse').innerHTML=`<small>${refs[idx()]} · paraphrase</small><p>${faith[state.lang][idx()]}</p>`;$('#nav').innerHTML=[...words[state.lang].slice(0,6),tr.title()].map((s,i)=>`<button data-page="${i}" class="${page===i?'active':''}">${s}</button>`).join('');let v=$('#view');v.innerHTML=`<h2>${page===6?tr.title():t(page)}</h2>`;if(page===6){v.innerHTML+='<div id="training-root"></div>';tr.render();return};if(page===0)v.innerHTML+=overview(day());if(page===1)v.innerHTML+=`<form id="food"><label>${t(19)}<input name="name" required></label><label>${t(20)}<input name="amount" type="number" min="1" value="100" required></label><input id="barcode" placeholder="EAN / UPC"><button type="button" id="lookup">${t(21)}</button><p class="muted">Nutrition per 100 g · water, creatine, weight: absolute</p>${metrics.map(k=>`<label>${name(k)} (${unit(k)})<input name="${k}" type="number" min="0" step="any" value="0"></label>`).join('')}<button>${t(6)}</button></form>`+state.entries.filter(e=>e.date===day()).map(e=>`<article>${esc(e.name)} · ${e.values.kcal||0} kcal <button data-delete="${e.id}">${t(11)}</button></article>`).join('');if(page===2)v.innerHTML+=`<h3>${t(10)}</h3><p>${faith[state.lang][3]}</p><h3>${t(23)}</h3><p>${faith[state.lang][4]}</p><button id="favorite">♡ ${t(22)}</button><p>${state.favorites.map(i=>esc(faith[state.lang][i])).join(' · ')}</p><h3>${t(9)}</h3><form id="journal"><textarea required name="note"></textarea><button>${t(6)}</button></form>`+state.journal.map(j=>`<article>${esc(j.date)} — ${esc(j.note)} <button data-note="${j.id}">${t(11)}</button></article>`).join('');if(page===3)v.innerHTML+=Array.from({length:7},(_,i)=>{let d=new Date();d.setDate(d.getDate()-i);let s=d.toLocaleDateString('sv-SE');return `<h3>${s}</h3>${overview(s)}`}).join('');if(page===4)v.innerHTML+=`<select id="language">${langs.map((l,i)=>`<option value="${l}" ${l===state.lang?'selected':''}>${['Deutsch','English','Русский','Español','Français','Português'][i]}</option>`).join('')}</select><h3>${t(8)}</h3><form id="goals">${metrics.map(k=>`<label>${name(k)} (${unit(k)})<input name="${k}" type="number" min="0" step="any" value="${state.goals[k]||0}"></label>`).join('')}<button>${t(6)}</button></form>`;if(page===5)v.innerHTML+=!api?'<p>Local guest mode · Firebase setup required (README).</p>':user?`<p>${esc(user.email)} · ${user.emailVerified?'✓':'Verify your email, then sign in again.'}</p><button id="logout">${t(16)}</button><button id="deleteAccount">${t(18)}</button>`:`<form id="account"><label>${t(12)}<input name="email" type="email" required></label><label>${t(13)}<input name="password" type="password" minlength="6" required></label><button name="action" value="login">${t(15)}</button><button name="action" value="register">${t(14)}</button><button type="button" id="reset">${t(17)}</button></form>`;}
document.addEventListener('click',async e=>{let b=e.target.closest('button');if(!b||deleting||!accountReady||b.dataset.tr!==undefined)return;try{if(b.dataset.page!==undefined){page=+b.dataset.page;render()}if(b.dataset.delete){state.entries=state.entries.filter(x=>x.id!==b.dataset.delete);await save();render()}if(b.dataset.note){state.journal=state.journal.filter(x=>x.id!==b.dataset.note);await save();render()}if(b.id==='favorite'){if(!state.favorites.includes(idx()))state.favorites.push(idx());await save();render()}if(b.id==='lookup'){let code=$('#barcode').value.trim();if(!/^\d{8,14}$/.test(code))throw Error('Invalid barcode');let r=await fetch('https://world.openfoodfacts.org/api/v2/product/'+code+'.json');let j=await r.json();if(j.status!==1)throw Error('Product not found');let p=j.product,n=p.nutriments||{},f=$('#food');f.elements.name.value=p.product_name||code;for(let [k,key] of Object.entries({kcal:'energy-kcal',protein:'proteins',carbs:'carbohydrates',fat:'fat',sugar:'sugars',fiber:'fiber',salt:'salt'}))f.elements[k].value=n[key+'_100g']||0;msg('Open Food Facts · check values on packaging.')}if(b.id==='logout')await api.signOut(api.auth);if(b.id==='reset'){await api.sendPasswordResetEmail(api.auth,$('#account').elements.email.value);msg('Email requested.')}if(b.id==='deleteAccount'&&!deleting&&confirm(t(18)+'?')){
  const account=api.auth.currentUser;
  if(!account) return;
  const pw=prompt(t(13));
  if(!pw)return;
  deleting=true;
  b.disabled=true;
  try{
    await api.reauthenticateWithCredential(account,api.EmailAuthProvider.credential(account.email,pw));
    await account.reload();
    await account.getIdToken(true);
    await waitForStorage(state);
    await api.waitForPendingWrites(api.db);
    const prayersRef=api.collection(api.db,'users',account.uid,'prayers');
    while(true){const snap=await api.getDocsFromServer(api.query(prayersRef,api.limit(400)));if(snap.empty)break;const batch=api.writeBatch(api.db);snap.docs.forEach(d=>batch.delete(d.ref));await batch.commit();}
    if(!(await api.getDocsFromServer(api.query(prayersRef,api.limit(1)))).empty)throw Error('Prayer deletion not confirmed');
    const ref=api.doc(api.db,'users',account.uid);
    await api.deleteDoc(ref);
    const check=await api.getDocFromServer(ref);
    if(check.exists())throw Error('Cloud data deletion could not be confirmed.');
    localStorage.removeItem('gf-'+account.uid);
    localStorage.removeItem('gf-pending-'+account.uid);
    state=fresh();
    tr.reset();
    
// GraceFuel 95.6 - Delete personal reports

const reportsRef = api.collection(
  api.db,
  'devotionalReports'
);

const ownReports = api.query(
  reportsRef,
  api.where('uid', '==', uid),
  api.limit(400)
);

while (true) {
  const snapshot =
    await api.getDocsFromServer(ownReports);

  if (snapshot.empty) break;

  const batch = api.writeBatch(api.db);

  snapshot.docs.forEach(item => {
    batch.delete(item.ref);
  });

  await batch.commit();
}

const remainingReports =
  await api.getDocsFromServer(ownReports);

if (!remainingReports.empty) {
  throw Error('Report deletion not confirmed');
}

if (api.auth.currentUser?.uid !== uid) {
  throw Error('Account changed');
}

// GraceFuel 97.3 - Delete privacy record

if (api.auth.currentUser?.uid !== uid) {
  throw new Error('Account changed');
}

const privacyRef = api.doc(
  api.db,
  'privacyConsents',
  uid
);

await api.deleteDoc(privacyRef);

const remainingPrivacy =
  await api.getDocFromServer(privacyRef);

if (remainingPrivacy.exists()) {
  throw new Error(
    'Privacy record deletion not confirmed'
  );
}

if (api.auth.currentUser?.uid !== uid) {
  throw new Error('Account changed');
}

    await api.deleteUser(account);
    render();
    msg(state.lang==='de'?'Konto und Cloud-Daten gelöscht.':'Account and cloud data deleted.');
  }finally{deleting=false;b.disabled=false;}
}}catch(err){msg(err.message)}});
document.addEventListener('change',async e=>{if(accountReady&&!deleting&&e.target.id==='language'){state.lang=e.target.value;await save();render()}});document.addEventListener('submit',async e=>{e.preventDefault();if(deleting||!accountReady)return;let f=new FormData(e.target);try{if(!['food','goals','journal','account'].includes(e.target.id))return;if(e.target.id==='food'){let values={};for(let k of metrics)values[k]=+f.get(k)*(['water','creatine','weight'].includes(k)?1:+f.get('amount')/100);state.entries.push({id:crypto.randomUUID(),date:day(),name:f.get('name'),values})}if(e.target.id==='goals')state.goals=Object.fromEntries(metrics.filter(k=>+f.get(k)>0).map(k=>[k,+f.get(k)]));if(e.target.id==='journal')state.journal.push({id:crypto.randomUUID(),date:day(),note:f.get('note')});if(e.target.id==='account'){if(e.submitter.value==='register'){let c=await api.createUserWithEmailAndPassword(api.auth,f.get('email'),f.get('password'));await api.sendEmailVerification(c.user);msg('Verification email sent.')}else await api.signInWithEmailAndPassword(api.auth,f.get('email'),f.get('password'));return}await save();render()}catch(err){msg(err.message)}});
// Initialization follows the UI definitions below.
let bibleOpen=false, prayerOpen=false;
let prayerSession=0, prayerStop=null;
const prayerTitles={de:['Gebetstagebuch','Meine Gebete öffnen','Bitte melde dich mit bestätigter E-Mail an.','Gebete werden geladen…','Speichern nur mit Internetverbindung.'],en:['Prayer Journal','Open my prayers','Sign in with a verified email.','Loading prayers…','Internet connection required to save.'],ru:['Молитвенный дневник','Мои молитвы','Войдите с подтверждённой почтой.','Загрузка…','Для сохранения нужен интернет.'],es:['Diario de oración','Mis oraciones','Inicia sesión con correo verificado.','Cargando…','Se necesita internet para guardar.'],fr:['Journal de prière','Mes prières','Connectez-vous avec un courriel vérifié.','Chargement…','Connexion internet nécessaire.'],pt:['Diário de oração','Minhas orações','Entre com email verificado.','Carregando…','Internet necessária para salvar.']};
function stopPrayers(){prayerSession++;if(prayerStop)prayerStop();prayerStop=null;}
function ownerReady(){return accountReady&&!deleting&&!!user?.emailVerified&&api?.auth.currentUser?.uid===user.uid;}
function bibleReady(){return accountReady&&!deleting&&(ownerReady()||(!user&&!api?.auth.currentUser));}
connectBibleAccount({get:()=>bibleReady()?state:null,ready:bibleReady,save:()=>{if(bibleReady())return save();}});
const baseRender=render;
render=function(){
  stopPrayers();closeBibleOverlays();baseRender();
  const d=dashboardText[state.lang]||dashboardText.de;
  $('#slogan').textContent=d.slogan;
  $('#verse').innerHTML=dailyCard(state.lang,idx(),faith[state.lang][idx()],state.favorites.includes(idx()));
  $('#nav').innerHTML=navigation(state.lang,page);
  $('#nav').setAttribute('aria-label',d.profile+' / '+d.today);
  const view=$('#view');
  if(!accountReady){view.textContent='Loading…';return;}
  if(page===0)view.innerHTML=`<h2>${d.today}</h2>`+dashboard({lang:state.lang,goals:state.goals,total,name,unit,date:day()});
  if(page===7)view.innerHTML=`<h2>${d.profile}</h2><div class="profile-menu"><button data-page="3">${t(3)}</button><button data-page="4">${t(4)}</button><button data-page="5">${t(5)}</button></div>`;
  if(page!==2){bibleOpen=false;prayerOpen=false;}
  if(page===2){
    const b=bibleText[state.lang]||bibleText.de;
    const p=prayerTitles[state.lang]||prayerTitles.de;
    if(bibleOpen){view.innerHTML=`<button type="button" id="closeBible">← ${d.faith}</button>${bibleReader(state.lang)}`;return;}
    if(prayerOpen){openPrayerView(view,p);return;}
    view.insertAdjacentHTML('afterbegin',`<div class="faith-card"><h2>${b.title}</h2><button type="button" id="openBible" class="primary-action">${b.read}</button></div><div class="faith-card"><h2>${p[0]}</h2><button type="button" id="openPrayers" class="primary-action">${p[1]}</button></div>`);
  }
  if(page===5&&ownerReady()){
    const texts={de:['Frühere Bibeldaten übernehmen','Möchtest du die bisherigen lokalen Bibeldaten in dein Konto übernehmen?','Bibeldaten übernommen.'],en:['Import previous Bible data','Import previous local Bible data into your account?','Bible data imported.'],ru:['Импорт данных Библии','Перенести прежние данные в аккаунт?','Данные импортированы.'],es:['Importar datos bíblicos','¿Importar los datos anteriores a tu cuenta?','Datos importados.'],fr:['Importer les données bibliques','Importer les anciennes données dans votre compte ?','Données importées.'],pt:['Importar dados bíblicos','Importar os dados anteriores para sua conta?','Dados importados.']};
    const l=texts[state.lang]||texts.de;const b=document.createElement('button');b.type='button';b.textContent=l[0];b.onclick=()=>{if(ownerReady()&&confirm(l[1]))importPreviousBibleData();};view.append(b);
  }
};
function openPrayerView(view,p){
  view.replaceChildren();const back=document.createElement('button');back.type='button';back.textContent='← '+t(2);back.onclick=()=>{prayerOpen=false;render();};view.append(back);
  const root=document.createElement('div');view.append(root);
  if(!ownerReady()){root.textContent=p[2];return;}
  root.textContent=p[3];
  const uid=user.uid, session=prayerSession;
  const valid=()=>ownerReady()&&user.uid===uid&&session===prayerSession&&root.isConnected;
  const collection=api.collection(api.db,'users',uid,'prayers');
  let items=[], busy=false, mounted=false, displayed=[];
  let received=false, refreshQueued=false;
  const signature=list=>JSON.stringify([...list].sort((a,b)=>a.id.localeCompare(b.id)));
  function refresh(){
    if(!valid()||!received||busy||root.querySelector('input,textarea'))return;
    if(!mounted||signature(items)!==signature(displayed))mount();
  }
  function queueRefresh(){
    if(refreshQueued)return;
    refreshQueued=true;
    setTimeout(()=>{refreshQueued=false;refresh();},0);
  }
  function mount(){
    if(!valid())return;
    mounted=true;
    // Capture the displayed list so remote changes cannot be mistaken for local edits.
    displayed=structuredClone(items);
    prayerJournal({root,lang:state.lang,get:()=>displayed,close:()=>{prayerOpen=false;render();},save:async next=>{
      if(!valid()||busy||!navigator.onLine)throw Error(p[4]);
      const old=new Map(displayed.map(x=>[x.id,x]));const newer=new Map(next.map(x=>[x.id,x]));
      const changes=[];
      for(const [id,x] of newer)if(JSON.stringify(old.get(id))!==JSON.stringify(x))changes.push([id,x]);
      for(const id of old.keys())if(!newer.has(id))changes.push([id,null]);
      if(!changes.length)return;
      busy=true;
      try{
        await api.runTransaction(api.db,async tx=>{
          if(!valid())throw Error('Account changed');
          const reads=await Promise.all(changes.map(([id])=>tx.get(api.doc(collection,id))));
          for(let i=0;i<changes.length;i++){
            const [id,x]=changes[i], before=old.get(id), remote=reads[i];
            if(Boolean(before)!==remote.exists()||(before&&Object.keys(before).some(k=>before[k]!==remote.data()[k])))throw Error('Prayer changed on another device. Reopen journal.');
            if(!valid())throw Error('Account changed');
            if(x)tx.set(remote.ref,x);else tx.delete(remote.ref);
          }
        });
        if(!valid())throw Error('Account changed');
        displayed=structuredClone(next);
      }finally{busy=false;queueRefresh();}
    }});
  }
  const observer=new MutationObserver(queueRefresh);
  observer.observe(root,{childList:true,subtree:true});
  const unsubscribe=api.onSnapshot(collection,{includeMetadataChanges:true},snap=>{
    if(!valid()||snap.metadata.fromCache||snap.metadata.hasPendingWrites)return;
    items=snap.docs.map(d=>d.data());received=true;queueRefresh();
  },e=>{if(valid()){if(!mounted)root.textContent=e.message;else msg(e.message);}});
  prayerStop=()=>{unsubscribe();observer.disconnect();};
}
document.addEventListener('click',async e=>{
  if(!accountReady||deleting)return;
  if(e.target.closest('#openBible')){bibleOpen=true;prayerOpen=false;render();}
  if(e.target.closest('#closeBible')){bibleOpen=false;render();}
  if(e.target.closest('#openPrayers')){prayerOpen=true;bibleOpen=false;render();}
  if(e.target.closest('#shareVerse')){
    const d=dashboardText[state.lang];const text=faith[state.lang][idx()]+'\n'+d.refs[idx()]+' · '+d.paraphrase+'\n\ngracefuel.';
    try{if(navigator.share)await navigator.share({text});else{await navigator.clipboard.writeText(text);msg('✓');}}catch(e){if(e.name!=='AbortError')console.error(e);}
  }
});
render();
if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(console.error);
if(firebaseConfig){try{
  const [a,b,c]=await Promise.all(['app','auth','firestore'].map(x=>import('https://www.gstatic.com/firebasejs/10.14.1/firebase-'+x+'.js')));
  const app=a.initializeApp(firebaseConfig);api={...b,...c,auth:b.getAuth(app),db:c.getFirestore(app)};
  b.onAuthStateChanged(api.auth,async u=>{
    const generation=++authGeneration;accountReady=false;stopPrayers();closeBibleOverlays();bibleOpen=false;prayerOpen=false;user=u;state=fresh();tr.reset();render();
    let next=u?fresh():readLocalState('gf-guest',fresh);
    let remote=next;
    if(u?.emailVerified){
      try{
        const snap=await c.getDocFromServer(c.doc(api.db,'users',u.uid));
        remote=snap.exists()?snap.data():{};
        next=normalizeState(remote,fresh);
      }catch(e){
        if(generation===authGeneration)msg(e.message);
        return;
      }
    }
    if(generation!==authGeneration||api.auth.currentUser?.uid!==u?.uid)return;
    state=next;
    initializeStorage(state,remote);
    accountReady=true;
    render();
    if(u?.emailVerified&&localStorage.getItem('gf-pending-'+u.uid)){
      msg('Unsaved local backup exists. Recovery required.');
    }
  });
}catch(e){accountReady=true;msg(e.message);render();}}

import { devotionalLibrary } from './devotional.js';

const devotionalLabels = {
  de: 'Andachtsbibliothek',
  en: 'Devotional Library',
  ru: 'Духовные размышления',
  es: 'Biblioteca devocional',
  fr: 'Bibliothèque de méditations',
  pt: 'Biblioteca devocional'
};

let devotionalOpen = false;
let devotionalGeneration = -1;

const renderBeforeDevotional = render;

render = function () {
  renderBeforeDevotional();

  if (
    page !== 2 ||
    !accountReady ||
    deleting ||
    bibleOpen ||
    prayerOpen ||
    devotionalGeneration !== authGeneration
  ) {
    devotionalOpen = false;
  }

  if (
    page !== 2 ||
    !accountReady ||
    deleting ||
    bibleOpen ||
    prayerOpen
  ) return;

  const view = document.getElementById('view');
  const lang = state.lang || 'de';
  const label =
    devotionalLabels[lang] ||
    devotionalLabels.de;

  if (devotionalOpen) {
    view.replaceChildren();

    const root = document.createElement('div');
    view.appendChild(root);

    const generation = authGeneration;
    const uid = user?.uid || null;

    const valid = () =>
      root.isConnected &&
      generation === authGeneration &&
      uid === (user?.uid || null) &&
      bibleReady();

    
    devotionalLibrary({
      root,
      lang,
      api,
      valid,

      get: () => valid()
        ? state.devotionalFavorites || []
        : [],


      save: async items => {
        if (!valid()) {
          throw Error('Account unavailable');
        }

  const next = [...new Set(items)]
  .filter(id =>
    typeof id === 'string' &&
    /^[a-zA-Z0-9_-]{1,100}$/.test(id)
  );

        if (uid) {
          const ref = api.doc(
            api.db,
            'users',
            uid
          );

          await api.setDoc(
            ref,
            { devotionalFavorites: next },
            { merge: true }
          );
        }

        if (!valid()) {
          throw Error('Account changed');
        }

        state.devotionalFavorites = next;

        localStorage.setItem(
          'gf-' + (uid || 'guest'),
          JSON.stringify(state)
        );
      },

      close: () => {
        devotionalOpen = false;
        render();
      }
    });

    return;
  }

  const card = document.createElement('div');
  card.className = 'faith-card';

  const title = document.createElement('h2');
  title.textContent = label;

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'primary-action';
  button.textContent = label;

  button.onclick = () => {
    devotionalGeneration = authGeneration;
    devotionalOpen = true;
    render();
  };

  card.append(title, button);

  const cards = view.querySelectorAll('.faith-card');

  if (cards.length) {
    cards[cards.length - 1].after(card);
  } else {
    view.prepend(card);
  }
};

render();
import { checkAdmin } from './admin.js';

// GraceFuel Version 45 - Administrator access

const adminLabels = {
  de: ['Administration', 'Administratorbereich', 'Zugriff wird geprüft…', 'Kein Zugriff', 'Zurück', 'Andachtsverwaltung folgt.'],
  en: ['Administration', 'Admin panel', 'Checking access…', 'Access denied', 'Back', 'Devotional management coming soon.'],
  ru: ['Администрирование', 'Панель администратора', 'Проверка доступа…', 'Нет доступа', 'Назад', 'Управление размышлениями.'],
  es: ['Administración', 'Panel de administración', 'Verificando acceso…', 'Acceso denegado', 'Volver', 'Gestión de devocionales.'],
  fr: ['Administration', 'Espace administrateur', 'Vérification…', 'Accès refusé', 'Retour', 'Gestion des méditations.'],
  pt: ['Administração', 'Painel administrativo', 'Verificando acesso…', 'Acesso negado', 'Voltar', 'Gestão de devocionais.']
};

let adminOpen = false;
let adminGeneration = -1;
let adminRenderSession = 0;

const renderBeforeAdmin = render;

render = function () {
  const session = ++adminRenderSession;

  renderBeforeAdmin();

  if (
    page !== 7 ||
    !ownerReady() ||
    adminGeneration !== authGeneration
  ) {
    adminOpen = false;
  }

  if (page !== 7 || !ownerReady()) {
    return;
  }

  const view = document.getElementById('view');
  const uid = user.uid;
  const generation = authGeneration;

  const l =
    adminLabels[state.lang] ||
    adminLabels.de;

  const valid = () =>
    session === adminRenderSession &&
    generation === authGeneration &&
    ownerReady() &&
    user.uid === uid &&
    page === 7 &&
    view.isConnected;

  if (adminOpen) {
    view.textContent = l[2];
  }

  checkAdmin({
    user,
    db: api.db,
    doc: api.doc,
    getDocFromServer: api.getDocFromServer
  }).then(allowed => {
    if (!valid()) return;

    if (!allowed) {
      if (adminOpen) {
        adminOpen = false;
        render();
        msg(l[3]);
      }
      return;
    }

    if (adminOpen) {
      view.replaceChildren();

      const back = document.createElement('button');
      back.type = 'button';
      back.textContent = '← ' + l[4];

      back.onclick = () => {
        adminOpen = false;
        render();
      };

      const title = document.createElement('h2');
      title.textContent = l[1];

      const card = document.createElement('div');
      card.className = 'faith-card';

      const badge = document.createElement('h3');
      badge.textContent = '✓ Administrator';
      badge.style.color = '#c9a76a';

      const info = document.createElement('p');
      info.textContent = l[5];

      card.append(badge, info);
      view.append(back, title, card);

      return;
    }

    const menu = view.querySelector('.profile-menu');

    if (!menu) return;

    const button = document.createElement('button');

    button.type = 'button';
    button.id = 'openAdmin';
    button.textContent = '⚙ ' + l[0];
    button.style.color = '#c9a76a';
    button.style.border = '1px solid #c9a76a';

    button.onclick = () => {
      if (!valid()) return;

      adminGeneration = authGeneration;
      adminOpen = true;
      render();
    };

    menu.append(button);
  });
};

render();
import { adminDevotionals } from './admin-devotionals.js';

// GraceFuel Version 47 - Devotional management

const adminObserver = new MutationObserver(() => {
  if (
    page !== 7 ||
    !adminOpen ||
    !ownerReady() ||
    adminGeneration !== authGeneration
  ) return;

  const view = document.getElementById('view');
  const card = view.querySelector('.faith-card');

  if (!card || view.querySelector('#manageDevotionals')) {
    return;
  }

  const button = document.createElement('button');

  button.id = 'manageDevotionals';
  button.type = 'button';
  button.className = 'primary-action';
  button.textContent = 'Andachten verwalten';

  button.onclick = async () => {
    button.disabled = true;

    const generation = authGeneration;
    const session = adminRenderSession;
    const uid = user.uid;

    const valid = () =>
      ownerReady() &&
      adminOpen &&
      page === 7 &&
      generation === authGeneration &&
      session === adminRenderSession &&
      user.uid === uid;

    const allowed = await checkAdmin({
      user,
      db: api.db,
      doc: api.doc,
      getDocFromServer: api.getDocFromServer
    });

    if (!valid()) return;

    if (!allowed) {
      adminOpen = false;
      render();
      return;
    }

    view.replaceChildren();

    const back = document.createElement('button');
    back.type = 'button';
    back.textContent = '← Administration';
    back.onclick = () => render();

    const root = document.createElement('div');
    root.id = 'manageDevotionals';

    view.append(back, root);

    await adminDevotionals({
      root,
      api,
      valid: () => valid() && root.isConnected
    });
  };

  card.append(button);
});

adminObserver.observe(
  document.getElementById('view'),
  {
    childList: true,
    subtree: true
  }
);

render();
import { nutrition } from './nutrition.js';
import { closeBarcodeScanner } from './barcode.js';

// GraceFuel Version 72 - Nutrition integration

let nutritionSession = 0;
let nutritionStop = null;
let nutritionWriting = false;

const renderBeforeNutrition = render;

const nutritionExtraLabels = {
  de: ['Wasser, Kreatin und Gewicht', 'Wasser (ml)', 'Kreatin (g)', 'Gewicht (kg)', 'Speichern'],
  en: ['Water, creatine and weight', 'Water (ml)', 'Creatine (g)', 'Weight (kg)', 'Save'],
  ru: ['Вода, креатин и вес', 'Вода (мл)', 'Креатин (г)', 'Вес (кг)', 'Сохранить'],
  es: ['Agua, creatina y peso', 'Agua (ml)', 'Creatina (g)', 'Peso (kg)', 'Guardar'],
  fr: ['Eau, créatine et poids', 'Eau (ml)', 'Créatine (g)', 'Poids (kg)', 'Enregistrer'],
  pt: ['Água, creatina e peso', 'Água (ml)', 'Creatina (g)', 'Peso (kg)', 'Salvar']
};

function stopNutrition() {
  nutritionSession++;

  if (nutritionStop) {
    nutritionStop();
    nutritionStop = null;
  }

  closeBarcodeScanner();
}

render = function () {
  stopNutrition();

  renderBeforeNutrition();

  if (
    page !== 1 ||
    !accountReady ||
    deleting
  ) return;

  const view = document.getElementById('view');

  const generation = authGeneration;
  const session = nutritionSession;
  const uid = user?.uid || null;
  const lang = state.lang || 'de';

  const l =
    nutritionExtraLabels[lang] ||
    nutritionExtraLabels.de;

  view.replaceChildren();

  const root = document.createElement('div');

  root.id = 'nutrition-root';

  view.append(root);

  const valid = () =>
    root.isConnected &&
    page === 1 &&
    accountReady &&
    !deleting &&
    generation === authGeneration &&
    session === nutritionSession &&
    uid === (user?.uid || null) &&
    bibleReady();

  async function changeEntries(change) {
    if (!valid()) {
      throw Error('Account unavailable');
    }

    if (nutritionWriting) {
      throw Error('Please wait');
    }

    nutritionWriting = true;

    try {
      let next;

      if (uid) {
        if (!ownerReady() || !navigator.onLine) {
          throw Error('Verified account and internet required');
        }

        const ref = api.doc(
          api.db,
          'users',
          uid
        );

        await api.runTransaction(
          api.db,
          async tx => {
            if (!valid()) {
              throw Error('Account changed');
            }

            const snapshot = await tx.get(ref);

            if (!valid()) {
              throw Error('Account changed');
            }

            const remote = snapshot.exists()
              ? snapshot.data()
              : state;

            const entries =
              Array.isArray(remote.entries)
                ? remote.entries
                : [];

            next = change(entries);

            tx.set(
              ref,
              { entries: next },
              { merge: true }
            );
          }
        );

      } else {
        next = change(state.entries || []);
      }

      if (
        generation !== authGeneration ||
        uid !== (user?.uid || null) ||
        deleting
      ) {
        throw Error('Account changed');
      }

      state.entries = next;

      localStorage.setItem(
        'gf-' + (uid || 'guest'),
        JSON.stringify(state)
      );

    } finally {
      nutritionWriting = false;
    }
  }

  nutritionStop = nutrition({
    root,
    lang,
    valid,

    get: () => valid()
      ? state.entries || []
      : [],

    add: async entry => {
      await changeEntries(entries => {
        if (entries.some(x => x.id === entry.id)) {
          return entries;
        }

        return [...entries, entry];
      });
    },

    remove: async id => {
      await changeEntries(entries =>
        entries.filter(x => x.id !== id)
      );
    }
  });

  // Preserve water, creatine and weight tracking.

  const extra = document.createElement('div');

  extra.className = 'faith-card';

  const heading = document.createElement('h3');
  heading.textContent = l[0];

  extra.append(heading);

  const fields = {};

  ['water', 'creatine', 'weight']
    .forEach((key, index) => {
      const label =
        document.createElement('label');

      label.textContent = l[index + 1];

      const field =
        document.createElement('input');

      field.type = 'number';
      field.min = '0';
      field.step = 'any';
      field.placeholder = '0';

      fields[key] = field;

      label.append(field);
      extra.append(label);
    });

  const saveButton =
    document.createElement('button');

  saveButton.type = 'button';
  saveButton.className = 'primary-action';
  saveButton.textContent = l[4];

  saveButton.onclick = async () => {
    if (!valid() || nutritionWriting) return;

    const values = {};

    for (const [key, field] of Object.entries(fields)) {
      if (field.value.trim() === '') continue;

      const value = Number(field.value);

      if (!Number.isFinite(value) || value <= 0) {
        field.focus();
        return;
      }

      values[key] = value;
    }

    if (!Object.keys(values).length) return;

    saveButton.disabled = true;

    try {
      const entries =
        Object.entries(values).map(([key, value]) => ({
          id: crypto.randomUUID(),
          date: day(),
          name: name(key),
          values: {
            [key]: value
          },
          source: 'manual'
        }));

      await changeEntries(current => [
        ...current,
        ...entries
      ]);

      if (valid()) render();

    } catch (error) {
      if (valid()) msg(error.message);

    } finally {
      saveButton.disabled = false;
    }
  };

  extra.append(saveButton);
  view.append(extra);
};

render();

import {
  readFoodLibrary,
  updateFoodLibrary
} from './food-library.js';

// GraceFuel Version 76 - Personal food library

let libraryWriting = false;

const renderBeforeLibrary = render;

render = function () {
  renderBeforeLibrary();

  if (
    page !== 1 ||
    !accountReady ||
    deleting ||
    !bibleReady()
  ) return;

  const root = document.getElementById(
    'nutrition-root'
  );

  if (!root) return;

  if (nutritionStop) {
    nutritionStop();
    nutritionStop = null;
  }

  const generation = authGeneration;
  const session = nutritionSession;
  const uid = user?.uid || null;
  const lang = state.lang || 'de';

  const sameAccount = () =>
    generation === authGeneration &&
    uid === (user?.uid || null) &&
    bibleReady();

  const valid = () =>
    sameAccount() &&
    root.isConnected &&
    page === 1 &&
    session === nutritionSession;

  async function changeNutrition(change) {
    if (!valid()) {
      throw Error('Account unavailable');
    }

    if (libraryWriting || nutritionWriting) {
      throw Error('Please wait');
    }

    libraryWriting = true;
    nutritionWriting = true;

    try {
      let next;

      if (uid) {
        if (
          !ownerReady() ||
          !navigator.onLine
        ) {
          throw Error(
            'Internet and verified account required'
          );
        }

        const ref = api.doc(
          api.db,
          'users',
          uid
        );

        await api.runTransaction(
          api.db,
          async tx => {
            if (!valid()) {
              throw Error('Account changed');
            }

            const snapshot = await tx.get(ref);

            if (!valid()) {
              throw Error('Account changed');
            }

            const remote = snapshot.exists()
              ? snapshot.data()
              : state;

            next = change(remote);

            tx.set(
              ref,
              next,
              { merge: true }
            );
          }
        );

      } else {
        next = change(state);
      }

      if (!sameAccount()) {
        throw Error('Account changed');
      }

      Object.assign(state, next);

      localStorage.setItem(
        'gf-' + (uid || 'guest'),
        JSON.stringify(state)
      );

    } finally {
      libraryWriting = false;
      nutritionWriting = false;
    }
  }

  nutritionStop = nutrition({
    root,
    lang,
    valid,

    get: () => valid()
      ? state.entries || []
      : [],

    getLibrary: () =>
      readFoodLibrary(
        valid() ? state : {}
      ),

    changeLibrary: async (action, food) => {
      await changeNutrition(remote => ({
        foodLibrary: updateFoodLibrary(
          remote,
          action,
          food
        )
      }));
    },

    add: async entry => {
      await changeNutrition(remote => {
        const entries =
          Array.isArray(remote.entries)
            ? remote.entries
            : [];

        if (
          entries.some(
            x => x.id === entry.id
          )
        ) {
          return {};
        }

        const {
          foodSnapshot,
          ...savedEntry
        } = entry;

        const next = {
          entries: [
            ...entries,
            savedEntry
          ]
        };

        if (foodSnapshot) {
          next.foodLibrary =
            updateFoodLibrary(
              remote,
              'recent',
              foodSnapshot
            );
        }

        return next;
      });
    },

    remove: async id => {
      await changeNutrition(remote => ({
        entries: (remote.entries || [])
          .filter(x => x.id !== id)
      }));
    }
  });
};

render();

import {
  mealJournalUI
} from './meal-journal-ui.js';

import {
  localDate,
  suggestedMeal,
  mealLabels,
  updateMealEntry,
  validMealDate,
  mealTypes
} from './meal-journal.js';

// GraceFuel Version 79 - Meal diary

let diaryDate = localDate();
let diaryMeal = suggestedMeal();
let diarySearchOpen = false;
let diaryGeneration = -1;

const renderBeforeDiary = render;

render = function () {
  renderBeforeDiary();

  if (
    diaryGeneration !== authGeneration
  ) {
    diaryGeneration = authGeneration;
    diaryDate = localDate();
    diaryMeal = suggestedMeal();
    diarySearchOpen = false;
  }

  if (page !== 1) {
    diarySearchOpen = false;
    return;
  }

  if (
    !accountReady ||
    deleting ||
    !bibleReady()
  ) return;

  const root = document.getElementById(
    'nutrition-root'
  );

  if (!root) return;

  if (nutritionStop) {
    nutritionStop();
    nutritionStop = null;
  }

  const uid = user?.uid || null;
  const generation = authGeneration;
  const session = nutritionSession;
  const lang = state.lang || 'de';

  const l = mealLabels[lang] ||
    mealLabels.de;

  const sameAccount = () =>
    generation === authGeneration &&
    uid === (user?.uid || null) &&
    bibleReady();

  const valid = () =>
    sameAccount() &&
    root.isConnected &&
    page === 1 &&
    session === nutritionSession;

  async function changeDiary(change) {
    if (!valid()) {
      throw Error('Account unavailable');
    }

    if (
      nutritionWriting ||
      libraryWriting
    ) {
      throw Error('Please wait');
    }

    nutritionWriting = true;
    libraryWriting = true;

    try {
      let next;

      if (uid) {
        if (
          !ownerReady() ||
          !navigator.onLine
        ) {
          throw Error(
            'Verified account and internet required'
          );
        }

        const ref = api.doc(
          api.db,
          'users',
          uid
        );

        await api.runTransaction(
          api.db,
          async tx => {
            if (!valid()) {
              throw Error('Account changed');
            }

            const snapshot = await tx.get(ref);

            if (!valid()) {
              throw Error('Account changed');
            }

            const remote = snapshot.exists()
              ? snapshot.data()
              : state;

            next = change(remote);

            if (Object.keys(next).length) {
              tx.set(
                ref,
                next,
                { merge: true }
              );
            }
          }
        );

      } else {
        next = change(state);
      }

      if (!sameAccount()) {
        throw Error('Account changed');
      }

      Object.assign(state, next);

      localStorage.setItem(
        'gf-' + (uid || 'guest'),
        JSON.stringify(state)
      );

    } finally {
      nutritionWriting = false;
      libraryWriting = false;
    }
  }

  async function removeEntry(id) {
    await changeDiary(remote => ({
      entries: (remote.entries || [])
        .filter(x => x.id !== id)
    }));
  }

  root.replaceChildren();

  if (!diarySearchOpen) {
    mealJournalUI({
      root,
      lang,
      valid,

      initialDate: diaryDate,
      initialMeal: diaryMeal,

      get: () => valid()
        ? state.entries || []
        : [],

      onSelection: selection => {
        diaryDate = selection.date;
        diaryMeal = selection.meal;
      },

      addFood: selection => {
        if (!valid()) return;

        diaryDate = selection.date;
        diaryMeal = selection.meal;

        diarySearchOpen = true;

        render();
      },

      update: async (id, changes) => {
        await changeDiary(remote => ({
          entries: updateMealEntry(
            remote.entries || [],
            id,
            changes
          )
        }));
      },

      remove: removeEntry
    });

    return;
  }

  const back = document.createElement(
    'button'
  );

  back.type = 'button';
  back.textContent = '← ' + l[4];

  back.onclick = () => {
    if (!valid()) return;

    diarySearchOpen = false;
    render();
  };

  const heading = document.createElement(
    'h3'
  );

  heading.style.color = '#c9a76a';

  heading.textContent =
    diaryDate + ' · ' +
    l[mealTypes.indexOf(diaryMeal)];

  const searchRoot =
    document.createElement('div');

  root.append(
    back,
    heading,
    searchRoot
  );

  const searchValid = () =>
    valid() &&
    searchRoot.isConnected &&
    diarySearchOpen;

  nutritionStop = nutrition({
    root: searchRoot,
    lang,
    valid: searchValid,

    get: () => [],

    getLibrary: () =>
      readFoodLibrary(
        searchValid() ? state : {}
      ),

    changeLibrary: async (action, food) => {
      if (!searchValid()) {
        throw Error('Account unavailable');
      }

      await changeDiary(remote => ({
        foodLibrary: updateFoodLibrary(
          remote,
          action,
          food
        )
      }));
    },

    add: async entry => {
      if (!searchValid()) {
        throw Error('Account unavailable');
      }

      const date = diaryDate;
      const meal = diaryMeal;

      if (
        !validMealDate(date) ||
        !mealTypes.includes(meal)
      ) {
        throw Error('Invalid meal or date');
      }

      await changeDiary(remote => {
        const entries =
          Array.isArray(remote.entries)
            ? remote.entries
            : [];

        if (
          entries.some(
            x => x.id === entry.id
          )
        ) {
          return {};
        }

        const {
          foodSnapshot,
          ...savedEntry
        } = entry;

        const next = {
          entries: [
            ...entries,
            {
              ...savedEntry,
              date,
              meal
            }
          ]
        };

        if (foodSnapshot) {
          next.foodLibrary =
            updateFoodLibrary(
              remote,
              'recent',
              foodSnapshot
            );
        }

        return next;
      });

      if (searchValid()) {
        diarySearchOpen = false;
        render();
      }
    },

    remove: removeEntry
  });
};

render();

import {
  recipesUI
} from './recipes-ui.js';

import {
  readRecipes,
  updateRecipes,
  recipeLabels
} from './recipes.js';

// GraceFuel Version 84 - Recipe integration

let recipesOpen = false;
let recipesGeneration = -1;
let recipesWriting = false;

const renderBeforeRecipes = render;

render = function () {
  renderBeforeRecipes();

  if (
    recipesGeneration !== authGeneration
  ) {
    recipesGeneration = authGeneration;
    recipesOpen = false;
  }

  if (page !== 1) {
    recipesOpen = false;
    return;
  }

  if (
    !accountReady ||
    deleting ||
    !bibleReady()
  ) return;

  const root = document.getElementById(
    'nutrition-root'
  );

  if (!root) return;

  const lang = state.lang || 'de';

  const l = recipeLabels[lang] ||
    recipeLabels.de;

  const uid = user?.uid || null;
  const generation = authGeneration;
  const session = nutritionSession;

  const sameAccount = () =>
    generation === authGeneration &&
    uid === (user?.uid || null) &&
    bibleReady();

  const valid = () =>
    sameAccount() &&
    root.isConnected &&
    page === 1 &&
    session === nutritionSession;

  async function changeRecipeData(change) {
    if (!valid()) {
      throw Error('Account unavailable');
    }

    if (
      recipesWriting ||
      nutritionWriting ||
      libraryWriting
    ) {
      throw Error('Please wait');
    }

    recipesWriting = true;
    nutritionWriting = true;
    libraryWriting = true;

    try {
      let next;

      if (uid) {
        if (
          !ownerReady() ||
          !navigator.onLine
        ) {
          throw Error(
            'Verified account and internet required'
          );
        }

        const ref = api.doc(
          api.db,
          'users',
          uid
        );

        await api.runTransaction(
          api.db,

          async tx => {
            if (!valid()) {
              throw Error('Account changed');
            }

            const snapshot = await tx.get(ref);

            if (!valid()) {
              throw Error('Account changed');
            }

            const remote = snapshot.exists()
              ? snapshot.data()
              : state;

            next = change(remote);

            if (Object.keys(next).length) {
              tx.set(
                ref,
                next,
                { merge: true }
              );
            }
          }
        );

      } else {
        next = change(state);
      }

      if (!sameAccount()) {
        throw Error('Account changed');
      }

      Object.assign(state, next);

      localStorage.setItem(
        'gf-' + (uid || 'guest'),
        JSON.stringify(state)
      );

    } finally {
      recipesWriting = false;
      nutritionWriting = false;
      libraryWriting = false;
    }
  }

  if (recipesOpen) {
    if (nutritionStop) {
      nutritionStop();
      nutritionStop = null;
    }

    closeBarcodeScanner();

    root.replaceChildren();

    const recipeRoot =
      document.createElement('div');

    root.append(recipeRoot);

    const recipeValid = () =>
      valid() &&
      recipesOpen &&
      recipeRoot.isConnected;

    recipesUI({
      root: recipeRoot,
      lang,
      valid: recipeValid,

      get: () => recipeValid()
        ? readRecipes(state)
        : [],

      getLibrary: () =>
        readFoodLibrary(
          recipeValid() ? state : {}
        ),

      change: async (action, recipe) => {
        if (!recipeValid()) {
          throw Error('Account unavailable');
        }

        await changeRecipeData(remote => ({
          recipes: updateRecipes(
            remote,
            action,
            recipe
          )
        }));
      },

      add: async entry => {
        if (!recipeValid()) {
          throw Error('Account unavailable');
        }

        const date = diaryDate;
        const meal = diaryMeal;

        if (
          !validMealDate(date) ||
          !mealTypes.includes(meal)
        ) {
          throw Error(
            'Invalid meal or date'
          );
        }

        await changeRecipeData(remote => {
          const entries =
            Array.isArray(remote.entries)
              ? remote.entries
              : [];

          if (
            entries.some(
              item => item.id === entry.id
            )
          ) {
            return {};
          }

          return {
            entries: [
              ...entries,
              {
                ...entry,
                date,
                meal
              }
            ]
          };
        });

        if (recipeValid()) {
          diarySearchOpen = false;
        }
      },

      close: () => {
        if (!recipeValid()) return;

        recipesOpen = false;

        render();
      }
    });

    return;
  }

  // Recipes are available after
  // selecting a meal in the diary.

  if (!diarySearchOpen) return;

  const button =
    document.createElement('button');

  button.type = 'button';

  button.className = 'primary-action';

  button.textContent = '＋ ' + l[0];

  button.style.cssText = `
    width:100%;
    padding:14px;
    margin:10px 0;
    border:1px solid #c9a76a;
    border-radius:12px;
    background:#191919;
    color:#c9a76a;
    font-weight:600;
  `;

  button.onclick = () => {
    if (
      !valid() ||
      recipesWriting ||
      nutritionWriting ||
      libraryWriting
    ) return;

    recipesOpen = true;

    render();
  };

  root.prepend(button);
};

render();

import {
  nutritionStatsUI
} from './nutrition-stats-ui.js';

// GraceFuel Version 89 Integration

const renderBeforeNutritionStats = render;

render = function () {
  renderBeforeNutritionStats();

  if (page !== 3) return;

  if (
    !accountReady ||
    deleting ||
    !bibleReady()
  ) return;

  const view =
    document.getElementById('view');

  if (!view) return;

  const generation = authGeneration;

  const uid = user?.uid || null;

  view.replaceChildren();

  const statsRoot =
    document.createElement('div');

  statsRoot.id = 'nutrition-stats-root';

  view.append(statsRoot);

  const valid = () =>
    statsRoot.isConnected &&
    page === 3 &&
    accountReady &&
    !deleting &&
    generation === authGeneration &&
    uid === (user?.uid || null) &&
    bibleReady();

  nutritionStatsUI({
    root: statsRoot,

    lang: state.lang || 'de',

    get: () => valid()
      ? state
      : {},

    valid
  });
};

render();

// GraceFuel 91.4 - Recovery interface

import {
  readPendingStorage,
  recoverPendingStorage
} from './storage.js';

const recoveryLabels = {
  de: [
    'Ungespeicherte Daten',
    'Gesicherte Änderungen wiederherstellen',
    'Daten wiederhergestellt.'
  ],
  en: [
    'Unsaved data',
    'Recover saved changes',
    'Data recovered.'
  ],
  ru: [
    'Несохранённые данные',
    'Восстановить изменения',
    'Данные восстановлены.'
  ],
  es: [
    'Datos sin guardar',
    'Recuperar cambios',
    'Datos recuperados.'
  ],
  fr: [
    'Données non enregistrées',
    'Restaurer les modifications',
    'Données restaurées.'
  ],
  pt: [
    'Dados não salvos',
    'Recuperar alterações',
    'Dados recuperados.'
  ]
};

const renderBeforeRecovery = render;

render = function () {
  renderBeforeRecovery();

  if (page !== 7 || !ownerReady()) return;

  const uid = user.uid;
  const generation = authGeneration;
  const current = state;

  let backup;

  try {
    backup = readPendingStorage(uid);
  } catch (error) {
    msg(error.message);
    return;
  }

  if (!backup) return;

  const l = recoveryLabels[state.lang]
    || recoveryLabels.de;

  const view = document.getElementById('view');

  const card = document.createElement('div');
  card.className = 'faith-card';

  const title = document.createElement('h3');
  title.textContent = l[0];

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'primary-action';
  button.textContent = l[1];

  const valid = () =>
    ownerReady() &&
    user.uid === uid &&
    authGeneration === generation &&
    state === current;

  button.onclick = async () => {
    if (!valid()) return;

    button.disabled = true;

    try {
      await recoverPendingStorage({
        state: current,
        uid,
        api,
        valid
      });

      if (valid()) {
        render();
        msg(l[2]);
      }
    } catch (error) {
      if (valid()) msg(error.message);
    } finally {
      button.disabled = false;
    }
  };

  card.append(title, button);
  view.append(card);
};

render();

import { exportPersonalData } from './data-export.js';

const exportLabels = {
  de: [
    'Meine Daten exportieren',
    'Export wird erstellt …',
    'Export wurde bereitgestellt.',
    'Export fehlgeschlagen.',
    'Die Datei enthält persönliche Daten. Möchtest du sie herunterladen?'
  ],
  en: [
    'Export my data',
    'Preparing export …',
    'Export is ready.',
    'Export failed.',
    'This file contains personal data. Download it?'
  ],
  ru: [
    'Экспорт моих данных',
    'Подготовка экспорта …',
    'Экспорт готов.',
    'Ошибка экспорта.',
    'Файл содержит личные данные. Скачать его?'
  ],
  es: [
    'Exportar mis datos',
    'Preparando exportación …',
    'Exportación lista.',
    'Error de exportación.',
    'El archivo contiene datos personales. ¿Descargarlo?'
  ],
  fr: [
    'Exporter mes données',
    'Préparation de l’export …',
    'Export disponible.',
    'Échec de l’export.',
    'Ce fichier contient des données personnelles. Le télécharger ?'
  ],
  pt: [
    'Exportar meus dados',
    'Preparando exportação …',
    'Exportação pronta.',
    'Falha na exportação.',
    'O arquivo contém dados pessoais. Baixar?'
  ]
};

let personalExportBusy = false;

function mountPersonalExport() {
  if (
    page !== 7 ||
    !accountReady ||
    deleting ||
    !user?.emailVerified ||
    !api ||
    api.auth.currentUser?.uid !== user.uid
  ) return;

  const menu = document.querySelector('.profile-menu');

  if (!menu || menu.querySelector('#gf-data-export')) {
    return;
  }

  const labels =
    exportLabels[state.lang] || exportLabels.en;

  const button = document.createElement('button');

  button.type = 'button';
  button.id = 'gf-data-export';
  button.textContent = labels[0];
  button.disabled = personalExportBusy;

  button.addEventListener('click', async event => {
    event.stopPropagation();

    if (personalExportBusy) return;

    const uid = user?.uid;
    const generation = authGeneration;

    const valid = () =>
      accountReady &&
      !deleting &&
      page === 7 &&
      authGeneration === generation &&
      user?.uid === uid &&
      api.auth.currentUser?.uid === uid &&
      api.auth.currentUser?.emailVerified === true;

    if (!valid()) return;

    if (!confirm(labels[4])) return;

    personalExportBusy = true;
    button.disabled = true;
    button.textContent = labels[1];

    try {
      const storage = await waitForStorage(state);

      if (
        !valid() ||
        storage.error ||
        storage.pending
      ) {
        throw new Error('Storage not ready');
      }

      await exportPersonalData({
        api,
        valid
      });

      if (valid()) alert(labels[2]);

    } catch (error) {
      console.error(error);

      if (valid()) alert(labels[3]);

    } finally {
      personalExportBusy = false;

      const currentButton =
        document.getElementById('gf-data-export');

      if (currentButton) {
        currentButton.disabled = false;
        currentButton.textContent =
          (exportLabels[state.lang] ||
           exportLabels.en)[0];
      }
    }
  });

  menu.appendChild(button);
}

const renderBeforePersonalExport = render;

render = function(...args) {
  const result = renderBeforePersonalExport.apply(
    this, args
  );

  mountPersonalExport();

  return result;
};

mountPersonalExport();

// GraceFuel 95.4 - Account deletion protection

document.addEventListener('click', async event => {
  const button = event.target.closest('#deleteAccount');

  if (!button) return;

  event.preventDefault();
  event.stopImmediatePropagation();

  if (deleting || !ownerReady()) return;

  const account = api.auth.currentUser;
  const uid = account.uid;
  const current = state;

  if (!confirm(t(18) + '?')) return;

  const password = prompt(t(13));

  if (!password) return;

  deleting = true;
  button.disabled = true;

  let locked = false;

  try {
    await api.reauthenticateWithCredential(
      account,
      api.EmailAuthProvider.credential(
        account.email,
        password
      )
    );

    await account.reload();
    await account.getIdToken(true);

    if (api.auth.currentUser?.uid !== uid) {
      throw Error('Account changed');
    }

    stopPrayers();
    stopNutrition();
    closeBibleOverlays();

    const lockRef = api.doc(
      api.db, 'accountDeletions', uid
    );

    await api.runTransaction(api.db, async tx => {
      const snapshot = await tx.get(lockRef);

      if (!snapshot.exists()) {
        tx.set(lockRef, {
          createdAt: api.serverTimestamp()
        });
      }
    });

    locked = true;

    await waitForStorage(current);
    await api.waitForPendingWrites(api.db);

    const prayersRef = api.collection(
      api.db, 'users', uid, 'prayers'
    );

    while (true) {
      const snapshot = await api.getDocsFromServer(
        api.query(prayersRef, api.limit(400))
      );

      if (snapshot.empty) break;

      const batch = api.writeBatch(api.db);

      snapshot.docs.forEach(item => {
        batch.delete(item.ref);
      });

      await batch.commit();
    }

    const userRef = api.doc(
      api.db, 'users', uid
    );

    await api.deleteDoc(userRef);

    const [remainingData, remainingPrayers] =
      await Promise.all([
        api.getDocFromServer(userRef),
        api.getDocsFromServer(
          api.query(prayersRef, api.limit(1))
        )
      ]);

    if (
      remainingData.exists() ||
      !remainingPrayers.empty
    ) {
      throw Error('Deletion not confirmed');
    }

    await api.deleteUser(account);

    localStorage.removeItem('gf-' + uid);
    localStorage.removeItem('gf-pending-' + uid);

    state = fresh();
    initializeStorage(state);

    tr.reset();
    page = 5;

    alert('✓ ' + t(18));

  } catch (error) {
    console.error(error);

    if (locked) {
      alert(
        state.lang === 'de'
          ? 'Löschung unterbrochen. Bitte starte die Kontolöschung erneut. Weitere Cloud-Speichervorgänge sind gesperrt.'
          : 'Deletion interrupted. Please retry account deletion. Cloud writes are blocked.'
      );
    } else {
      alert(error.message);
    }

  } finally {
    deleting = false;
    button.disabled = false;
    render();
  }

}, true);

// GraceFuel 95.7 - Deletion recovery

const deletionRecoveryLabels = {
  de: [
    'Kontolöschung unterbrochen',
    'Deine Kontolöschung wurde begonnen. Bitte setze sie fort.',
    'Kontolöschung fortsetzen'
  ],
  en: [
    'Account deletion interrupted',
    'Please complete your account deletion.',
    'Continue account deletion'
  ],
  ru: [
    'Удаление аккаунта прервано',
    'Пожалуйста, завершите удаление аккаунта.',
    'Продолжить удаление'
  ],
  es: [
    'Eliminación interrumpida',
    'Completa la eliminación de tu cuenta.',
    'Continuar eliminación'
  ],
  fr: [
    'Suppression interrompue',
    'Veuillez terminer la suppression du compte.',
    'Continuer la suppression'
  ],
  pt: [
    'Exclusão interrompida',
    'Conclua a exclusão da sua conta.',
    'Continuar exclusão'
  ]
};

let deletionRecoveryUid = null;
let deletionRecoveryGeneration = -1;

const renderBeforeDeletionRecovery = render;

render = function (...args) {
  const result =
    renderBeforeDeletionRecovery.apply(this, args);

  if (!ownerReady()) return result;

  const uid = user.uid;
  const generation = authGeneration;

  function showRecovery() {
    if (
      !ownerReady() ||
      user.uid !== uid ||
      authGeneration !== generation
    ) return;

    const view = document.getElementById('view');

    if (!view) return;

    stopPrayers();
    stopNutrition();
    closeBibleOverlays();

    const l =
      deletionRecoveryLabels[state.lang] ||
      deletionRecoveryLabels.en;

    const title = document.createElement('h2');
    title.textContent = l[0];

    const info = document.createElement('p');
    info.textContent = l[1];

    const button = document.createElement('button');

    button.type = 'button';
    button.id = 'deleteAccount';
    button.textContent = l[2];
    button.className = 'primary-action';
    button.style.color = '#ef7777';

    view.replaceChildren(title, info, button);
  }

  if (
    deletionRecoveryUid === uid &&
    deletionRecoveryGeneration === generation
  ) {
    showRecovery();
    return result;
  }

  api.getDocFromServer(
    api.doc(api.db, 'accountDeletions', uid)
  ).then(snapshot => {
    if (
      !ownerReady() ||
      user.uid !== uid ||
      authGeneration !== generation
    ) return;

    if (snapshot.exists()) {
      deletionRecoveryUid = uid;
      deletionRecoveryGeneration = generation;

      showRecovery();
    }

  }).catch(error => {
    console.error(error);
  });

  return result;
};

render();

// GraceFuel 96.2 - Legal integration

import { mountLegal } from './legal.js';

const renderBeforeLegal = render;

render = function (...args) {
  const result =
    renderBeforeLegal.apply(this, args);

  if (
    page !== 7 ||
    !accountReady ||
    deleting ||
    adminOpen
  ) return result;

  const root = document.querySelector('.profile-menu');

  if (!root) return result;

  const generation = authGeneration;

  mountLegal({
    root,
    lang: state.lang,

    valid: () =>
      root.isConnected &&
      page === 7 &&
      accountReady &&
      !deleting &&
      !adminOpen &&
      authGeneration === generation
  });

  return result;
};

render();

// GraceFuel 96.5 - Registration integration

import {
  mountRegistration
} from './registration.js';

const renderBeforeRegistration = render;

render = function (...args) {
  const result =
    renderBeforeRegistration.apply(this, args);

  if (
    page !== 5 ||
    !accountReady ||
    deleting ||
    user ||
    !api
  ) return result;

  const root = document.getElementById('view');

  const generation = authGeneration;

  mountRegistration({
    root,
    lang: state.lang,

    valid: () =>
      root.isConnected &&
      page === 5 &&
      accountReady &&
      !deleting &&
      !user &&
      !api.auth.currentUser &&
      authGeneration === generation
  });

  return result;
};

render();

// GraceFuel 96.6 - Privacy integration

import {
  mountPrivacyConsent
} from './privacy-consent.js';

const renderBeforePrivacyConsent = render;

render = function (...args) {
  const result =
    renderBeforePrivacyConsent.apply(this, args);

  if (
    page !== 5 ||
    !accountReady ||
    deleting ||
    user ||
    !api
  ) return result;

  const root = document.getElementById('view');

  const generation = authGeneration;

  mountPrivacyConsent({
    root,
    lang: state.lang,

    valid: () =>
      !!root?.isConnected &&
      page === 5 &&
      accountReady &&
      !deleting &&
      !user &&
      !api.auth.currentUser &&
      authGeneration === generation
  });

  return result;
};

render();
