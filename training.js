export function training({get,save,esc,root}){
const dict={de:'Training|Trainingspläne|Neuer Plan|Planname|Übung|Hinzufügen|Sätze|Wdh.|kg|Pause (Sek.)|Starten|Bearbeiten|Löschen|Fertig|Pause starten|Überspringen|Training beenden|Historie|Fortschritt|Trainings|Volumen (kg)|Bestgewicht (kg)|Abbrechen|Speichern|Übung hinzufügen|Dauer (Min.)|Keine Daten|Laufendes Training|Plan löschen?|Training abbrechen?|Eintrag löschen?',en:'Training|Workout plans|New plan|Plan name|Exercise|Add|Sets|Reps|kg|Rest (sec)|Start|Edit|Delete|Done|Start rest|Skip|Finish workout|History|Progress|Workouts|Volume (kg)|Best weight (kg)|Cancel|Save|Add exercise|Duration (min)|No data|Active workout|Delete plan?|Discard workout?|Delete entry?',ru:'Тренировка|Планы|Новый план|Название|Упражнение|Добавить|Подходы|Повторы|кг|Отдых (сек)|Начать|Изменить|Удалить|Готово|Начать отдых|Пропустить|Завершить|История|Прогресс|Тренировки|Объём (кг)|Макс. вес (кг)|Отмена|Сохранить|Добавить упражнение|Время (мин)|Нет данных|Текущая тренировка|Удалить план?|Отменить тренировку?|Удалить запись?',es:'Entrenamiento|Planes|Nuevo plan|Nombre|Ejercicio|Añadir|Series|Reps|kg|Descanso (s)|Iniciar|Editar|Eliminar|Hecho|Iniciar descanso|Saltar|Finalizar|Historial|Progreso|Sesiones|Volumen (kg)|Peso máximo (kg)|Cancelar|Guardar|Añadir ejercicio|Duración (min)|Sin datos|Sesión activa|¿Eliminar plan?|¿Cancelar sesión?|¿Eliminar registro?',fr:'Entraînement|Programmes|Nouveau programme|Nom|Exercice|Ajouter|Séries|Rép.|kg|Repos (s)|Démarrer|Modifier|Supprimer|Terminé|Démarrer repos|Passer|Terminer|Historique|Progression|Séances|Volume (kg)|Poids max (kg)|Annuler|Enregistrer|Ajouter exercice|Durée (min)|Aucune donnée|Séance active|Supprimer le programme ?|Annuler la séance ?|Supprimer la séance ?',pt:'Treino|Planos|Novo plano|Nome|Exercício|Adicionar|Séries|Reps|kg|Pausa (s)|Iniciar|Editar|Excluir|Feito|Iniciar pausa|Pular|Finalizar|Histórico|Progresso|Treinos|Volume (kg)|Peso máximo (kg)|Cancelar|Salvar|Adicionar exercício|Duração (min)|Sem dados|Treino ativo|Excluir plano?|Cancelar treino?|Excluir registro?'};
const t=i=>(dict[get().lang]||dict.en).split('|')[i], data=()=>get().training??={plans:[],history:[],active:null}, id=()=>crypto.randomUUID(), copy=x=>JSON.parse(JSON.stringify(x));let draft=null, tab=0, selected='';const btn=(a,label,extra='')=>`<button type="button" data-tr="${a}" ${extra}>${esc(label)}</button>`, num=(v,min,max,step=1)=>`type="number" min="${min}" max="${max}" step="${step}" value="${v}"`;const volume=w=>w.exercises.reduce((a,e)=>a+e.sets.filter(s=>s.done).reduce((b,s)=>b+s.kg*s.reps,0),0);const fmt=n=>Math.round(n*10)/10;const persist=()=>{save();render()};
function render(){const r=root();if(!r)return;const d=data();let h=`<div class="tr-tabs">${[1,17,18].map((x,i)=>btn('tab'+i,t(x))).join('')}</div>`;if(d.active){let w=d.active;h+=`<article><h3>${t(27)} · ${esc(w.name)}</h3><div class="tr-timer"><small>${t(9)}</small><strong id="tr-clock">00:00</strong>${btn('rest',t(14))} ${btn('skip',t(15))}<input aria-label="${t(9)}" data-rest ${num(w.rest,1,3600)}></div>${w.exercises.map((e,i)=>`<article><h3>${esc(e.name)}</h3><div class="tr-set"><b>#</b><b>${t(8)}</b><b>${t(7)}</b><b>${t(13)}</b></div>${e.sets.map((s,j)=>`<div class="tr-set"><span>${j+1}</span><input aria-label="${t(8)}" data-set="${i},${j},kg" ${num(s.kg,0,2000,.01)}><input aria-label="${t(7)}" data-set="${i},${j},reps" ${num(s.reps,0,1000)}><input aria-label="${t(13)}" type="checkbox" data-set="${i},${j},done" ${s.done?'checked':''}></div>`).join('')}</article>`).join('')}${btn('finish',t(16))} ${btn('discard',t(22))}</article>`;}
if(tab===0){h+=`<h3>${t(1)}</h3>${btn('new',t(2))}`;if(draft){h+=`<article><label>${t(3)}<input data-draft="name" value="${esc(draft.name)}"></label>${draft.exercises.map((e,i)=>`<article><label>${t(4)}<input data-ex="${i},name" value="${esc(e.name)}"></label><div class="tr-fields">${[['count',6,1,30],['reps',7,1,1000],['kg',8,0,2000],['rest',9,1,3600]].map(([k,l,min,max])=>`<label>${t(l)}<input data-ex="${i},${k}" ${num(e[k],min,max,k==='kg'?.01:1)}></label>`).join('')}</div>${btn('remove',t(12),`data-i="${i}"`)}</article>`).join('')}${btn('add',t(24))} ${btn('save',t(23))} ${btn('cancel',t(22))}</article>`;}h+=d.plans.map(p=>`<article><h3>${esc(p.name)}</h3><p>${p.exercises.map(e=>esc(e.name)+' · '+e.count+' × '+e.reps).join('<br>')}</p>${d.active?'':btn('start',t(10),`data-id="${p.id}"`)} ${btn('edit',t(11),`data-id="${p.id}"`)} ${btn('delete',t(12),`data-id="${p.id}"`)}</article>`).join('');}
if(tab===1)h+=`<h3>${t(17)}</h3>`+(d.history.map(w=>`<article><h3>${esc(w.name)}</h3><p>${new Date(w.end).toLocaleString(get().lang)} · ${t(25)}: ${Math.round((w.end-w.start)/60000)} · ${t(20)}: ${fmt(volume(w))}</p>${w.exercises.map(e=>`<p>${esc(e.name)}: ${e.sets.filter(s=>s.done).map(s=>`${s.kg} × ${s.reps}`).join(' / ')}</p>`).join('')}${btn('delhistory',t(12),`data-id="${w.id}"`)}</article>`).join('')||t(26));
if(tab===2){let names=[...new Set(d.history.flatMap(w=>w.exercises.map(e=>e.name)))];if(!names.includes(selected))selected=names[0]||'';let points=d.history.slice().reverse().map(w=>({date:w.end,sets:w.exercises.filter(e=>e.name===selected).flatMap(e=>e.sets.filter(s=>s.done))})).filter(p=>p.sets.length).map(p=>({...p,best:Math.max(...p.sets.map(s=>s.kg)),vol:p.sets.reduce((a,s)=>a+s.kg*s.reps,0)}));let max=Math.max(1,...points.map(p=>p.best));h+=`<h3>${t(18)}</h3><p>${t(19)}: ${d.history.length} · ${t(20)}: ${fmt(d.history.reduce((a,w)=>a+volume(w),0))}</p><select id="tr-select">${names.map(n=>`<option ${n===selected?'selected':''}>${esc(n)}</option>`).join('')}</select><p>${t(21)}: ${fmt(Math.max(0,...points.map(p=>p.best)))}</p>${points.map(p=>`<article><small>${new Date(p.date).toLocaleDateString(get().lang)}</small><progress max="${max}" value="${p.best}"></progress>${p.best} kg · ${t(20)}: ${fmt(p.vol)}</article>`).join('')||t(26)}`;}
r.innerHTML=h;tick();}
function tick(){let el=document.getElementById('tr-clock'),w=data().active;if(!el||!w)return;let n=Math.max(0,Math.ceil(((w.until||0)-Date.now())/1000));el.textContent=`${String(Math.floor(n/60)).padStart(2,'0')}:${String(n%60).padStart(2,'0')}`;el.classList.toggle('tr-ready',n===0);}
setInterval(tick,250);document.addEventListener('visibilitychange',tick);
function change(e){let x=e.target,d=data();if(x.id==='tr-select'){selected=x.value;render();return}if(x.dataset.draft&&draft){draft.name=x.value;return}if(x.dataset.ex&&draft){let [i,k]=x.dataset.ex.split(',');draft.exercises[i][k]=k==='name'?x.value:Math.min(+x.max,Math.max(+x.min,+x.value||0));return}if(!d.active)return;if(x.hasAttribute('data-rest')){d.active.rest=Math.min(3600,Math.max(1,+x.value||180));save()}if(x.dataset.set){let [i,j,k]=x.dataset.set.split(','),s=d.active.exercises[i].sets[j];s[k]=k==='done'?x.checked:Math.min(+x.max,Math.max(0,+x.value||0));if(k==='done'&&s.done){d.active.rest=d.active.exercises[i].rest;d.active.until=Date.now()+d.active.rest*1000;render()}save()}}
document.addEventListener('input',e=>{if(root()&&root().contains(e.target)&& (e.target.dataset.draft||e.target.dataset.ex))change(e)});document.addEventListener('change',e=>{if(root()?.contains(e.target))change(e)});
document.addEventListener('click',e=>{let b=e.target.closest('[data-tr]');if(!b||!root()?.contains(b))return;let a=b.dataset.tr,d=data(),p=d.plans.find(p=>p.id===b.dataset.id);if(a.startsWith('tab'))tab=+a.slice(3);if(a==='new')draft={id:id(),name:'',exercises:[{name:'',count:3,reps:10,kg:0,rest:180}]};if(a==='edit'&&p)draft=copy(p);if(a==='add')draft.exercises.push({name:'',count:3,reps:10,kg:0,rest:180});if(a==='remove')draft.exercises.splice(+b.dataset.i,1);if(a==='cancel')draft=null;if(a==='save'){if(!draft.name.trim()||!draft.exercises.length||draft.exercises.some(e=>!e.name.trim())){root().querySelector('input:invalid')?.focus();return}d.plans=d.plans.filter(p=>p.id!==draft.id);d.plans.push(draft);draft=null}if(a==='delete'&&confirm(t(28)))d.plans=d.plans.filter(p=>p.id!==b.dataset.id);if(a==='start'&&p&&!d.active){let last=d.history.find(w=>w.planId===p.id);d.active={id:id(),planId:p.id,name:p.name,start:Date.now(),rest:p.exercises[0].rest,until:0,exercises:p.exercises.map(e=>({name:e.name,rest:e.rest,sets:Array.from({length:e.count},(_,j)=>{let old=last?.exercises.find(x=>x.name===e.name)?.sets[j];return {kg:old?.done?old.kg:e.kg,reps:old?.done?old.reps:e.reps,done:false}})}))}}if(a==='rest'&&d.active)d.active.until=Date.now()+d.active.rest*1000;if(a==='skip'&&d.active)d.active.until=0;if(a==='finish'&&d.active){d.history.unshift({...d.active,end:Date.now()});d.active=null;tab=1}if(a==='discard'&&confirm(t(29)))d.active=null;if(a==='delhistory'&&confirm(t(30)))d.history=d.history.filter(w=>w.id!==b.dataset.id);persist()});return {render,title:()=>t(0),reset:()=>{draft=null;tab=0;selected=''}};
}

// GraceFuel 92.1 integration

import {
  trainingExtras
} from './training-extras.js';

const training92 = training;

training = function(options) {
  const original = training92(options);
  const extras = trainingExtras(options);

  return {
    ...original,

    render() {
      original.render();
      extras.enhance();
    }
  };
};

// GraceFuel 93.0 integration

import {
  trainingStats
} from './training-stats.js';

const training922 = training;

training = function(options) {
  const original = training922(options);
  const stats = trainingStats(options);

  let selectedTab = 0;

  document.addEventListener('click',e=>{
    const button = e.target.closest(
      '[data-tr]'
    );

    if (
      !button ||
      !options.root()?.contains(button)
    ) return;

    const action = button.dataset.tr;

    if (/^tab[012]$/.test(action)) {
      selectedTab = Number(action.slice(3));
    }

    if (action==='finish' &&
        !options.get().training?.active) {
      selectedTab = 1;
    }

    update();
  });

  function update() {
    const r = options.root();

    if (!r) return;

    if (selectedTab===2) {
      stats.enhance();
    } else {
      r.querySelector(
        '.gf-training-stats'
      )?.remove();
    }
  }

  return {
    ...original,

    render() {
      original.render();
      update();
    },

    reset() {
      original.reset();
      selectedTab = 0;
    }
  };
};
