import { loadClassificationCatalogs, loadCardClassifications, saveCardClassifications } from './lib/training/normalizedClassification.js';
import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity, BarChart3, CalendarDays, Dumbbell, LayoutDashboard, Plus,
  Search, Download, Upload, X, ChevronRight, Clock3, TrendingUp,
  Library, Trash2, Save, LogOut, Mail, Lock, Wand2
} from 'lucide-react';
import { supabase } from './lib/supabase.js';
import './auth.css';
import './training.css';
import Generator from './Generator.jsx';
import Tracking from './Tracking.jsx';
import Workouts from './Workouts.jsx';
import LibraryView from './Library.jsx';
import { setUserRules } from './lib/training/match.js';
import { GROUPS, SECTION_OF, buildLibrary, byGroup, mergeChanges, splitChanges, groupChanges, renameChanges, hideChanges, removeChanges } from './lib/training/groups.js';
import { groupOfUse, proposeCard, savedCard } from './lib/training/cards.js';
import { isCardFile, planImport, toFile } from './lib/training/cardFile.js';
import { candidates } from './lib/training/engine.js';
import AddExercise from './AddExercise.jsx';
import NameInput from './NameInput.jsx';
import Stepper from './Stepper.jsx';import { savedNames } from './lib/training/suggest.js';
import { buildIndex, doneWorkouts, isPlanned, neglectedMain } from './lib/training/tracking.js';
import { canonicalOf } from './lib/training/match.js';
import { legacyWorkouts, workoutKey } from './lib/training/importLegacy.js';
import { downloadWorkoutPDF } from './lib/training/pdf.js';
import { todayISO, fmtDate } from './lib/training/dates.js';

const CATS = ['Activación general','Movilidad','Fortalecimiento','Core','Activación específica','Técnica','WOD','Estiramiento'];
const seed = [
 {id:'e1',name:'Dead Bug',category:'Fortalecimiento',pattern:'Core / anti-extensión',muscles:'Core',equipment:'Mat',level:'Todos'},
 {id:'e2',name:'Ankle Rocks',category:'Movilidad',pattern:'Dorsiflexión',muscles:'Tobillo / sóleo',equipment:'Pared',level:'Todos'},
 {id:'e3',name:'Front Rack Stretch',category:'Movilidad',pattern:'Flexión de hombro / muñeca',muscles:'Hombros / muñecas',equipment:'PVC',level:'Todos'},
 {id:'e4',name:'Scapular Push-ups',category:'Fortalecimiento',pattern:'Estabilidad escapular',muscles:'Escápulas',equipment:'Peso corporal',level:'Todos'},
 {id:'e5',name:'Clean Pull',category:'Activación específica',pattern:'Tracción olímpica',muscles:'Cadena posterior',equipment:'Barra',level:'Mixto'},
 {id:'e6',name:'Clean and Jerk',category:'WOD',pattern:'Levantamiento olímpico',muscles:'Cuerpo completo',equipment:'Barra',level:'Mixto'},
 {id:'e7',name:'Cossack Squat',category:'Movilidad',pattern:'Sentadilla lateral',muscles:'Aductores / cadera',equipment:'Peso corporal',level:'Mixto'},
 {id:'e8',name:'Single Leg Glute Bridge',category:'Fortalecimiento',pattern:'Extensión de cadera',muscles:'Glúteos',equipment:'Mat',level:'Todos'},
 {id:'e9',name:"World's Greatest Stretch",category:'Movilidad',pattern:'Movilidad global',muscles:'Cadera / columna torácica',equipment:'Peso corporal',level:'Todos'},
 {id:'e10',name:'Burpee',category:'WOD',pattern:'Empuje / acondicionamiento',muscles:'Cuerpo completo',equipment:'Peso corporal',level:'Mixto'}
];
const demo = [{id:'w1',date:'2026-12-14',title:'Clean and Jerk – 15 reps unbroken',duration:60,notes:'Buscar carga manteniendo las 15 repeticiones sin soltar la barra.',items:[{exerciseId:'e2',name:'Ankle Rocks',category:'Movilidad',sets:'1',reps:'10 por lado'},{exerciseId:'e3',name:'Front Rack Stretch',category:'Movilidad',sets:'1',reps:'30 seg'},{exerciseId:'e1',name:'Dead Bug',category:'Fortalecimiento',sets:'1',reps:'10'},{exerciseId:'e5',name:'Clean Pull',category:'Activación específica',sets:'1',reps:'8'},{exerciseId:'e6',name:'Clean and Jerk',category:'WOD',sets:'1',reps:'15 unbroken'}]}];

const readLocal = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
};
const mapWorkoutFromDb = (w) => ({
  id: w.id, date: w.workout_date, title: w.title,
  duration: w.duration, notes: w.notes || '', items: w.items || []
});
const mapWorkoutToDb = (w, userId) => ({
  id: w.id, user_id: userId, title: w.title,
  workout_date: w.date, duration: Number(w.duration) || 0,
  notes: w.notes || '', items: w.items || []
});

function App() {
 const [tab,setTab]=useState('Inicio');
 const [exercises,setExercises]=useState(()=>readLocal('abtm_exercises',seed));
 const [workouts,setWorkouts]=useState(()=>readLocal('abtm_workouts',demo));
 const [session,setSession]=useState(null), [authLoading,setAuthLoading]=useState(true);
 const [syncing,setSyncing]=useState(false), [authMode,setAuthMode]=useState('login');
 const [email,setEmail]=useState(''), [password,setPassword]=useState('');
 const [authMessage,setAuthMessage]=useState('');
 const [query,setQuery]=useState(''),[cat,setCat]=useState('Todas'),[showForm,setShowForm]=useState(false),[toast,setToast]=useState('');
 const [newW,setNewW]=useState({title:'',date:todayISO(),duration:60,notes:'',wod:'',wodReps:'',wodSets:'1'});
 const [selected,setSelected]=useState([]);
 const [cards,setCards]=useState({});
 const [catalogs,setCatalogs]=useState(null);
 const [cardsError,setCardsError]=useState('');

 const notify=(s)=>{setToast(s);setTimeout(()=>setToast(''),2800)};
 const backupLocal = (e=exercises,w=workouts) => {
   localStorage.setItem('abtm_exercises',JSON.stringify(e));
   localStorage.setItem('abtm_workouts',JSON.stringify(w));
 };

 useEffect(() => {
   let alive = true;
   supabase.auth.getSession().then(({data,error}) => {
     if (!alive) return;
     if (error) console.error(error);
     setSession(data?.session || null);
     if (!data?.session) setAuthLoading(false);
   });
   const {data:{subscription}} = supabase.auth.onAuthStateChange((_event,nextSession) => {
     if (!alive) return;
     setSession(nextSession);
     if (!nextSession) setAuthLoading(false);
   });
   return () => { alive=false; subscription.unsubscribe(); };
 }, []);

 useEffect(() => {
   if (!session?.user?.id) return;
   let cancelled = false;
   const sync = async () => {
     setAuthLoading(true); setSyncing(true);
     try {
       const [{data:dbExercises,error:eErr},{data:dbWorkouts,error:wErr}] = await Promise.all([
         supabase.from('exercises').select('*').order('created_at',{ascending:true}),
         supabase.from('workouts').select('*').order('workout_date',{ascending:false})
       ]);
       if (eErr) throw eErr;
       if (wErr) throw wErr;
       if (cancelled) return;
       const localExercises = readLocal('abtm_exercises',seed);
       const localWorkouts = readLocal('abtm_workouts',demo);
       let finalExercises = dbExercises || [];
       let finalWorkouts = (dbWorkouts || []).map(mapWorkoutFromDb);

       // Primera sincronización: importar el respaldo local solo si la cuenta está vacía.
       if (finalExercises.length === 0 && finalWorkouts.length === 0) {
         const hasLocalData = localExercises.length > 0 || localWorkouts.length > 0;
         if (hasLocalData) {
           const {error:ie} = await supabase.from('exercises').upsert(
             localExercises.map(e => ({...e,user_id:session.user.id})), {onConflict:'id'}
           );
           if (ie) throw ie;
           const {error:iw} = await supabase.from('workouts').upsert(
             localWorkouts.map(w => mapWorkoutToDb(w,session.user.id)), {onConflict:'id'}
           );
           if (iw) throw iw;
           const [{data:re,error:reErr},{data:rw,error:rwErr}] = await Promise.all([
             supabase.from('exercises').select('*').order('created_at',{ascending:true}),
             supabase.from('workouts').select('*').order('workout_date',{ascending:false})
           ]);
           if (reErr) throw reErr;
           if (rwErr) throw rwErr;
           finalExercises = re || [];
           finalWorkouts = (rw || []).map(mapWorkoutFromDb);
           notify('Datos locales migrados a Supabase');
         }
       } else {
         // Antes de reemplazar el estado local, conservar una copia recuperable en el navegador.
         backupLocal(localExercises,localWorkouts);
       }
       if (cancelled) return;
       setExercises(finalExercises);
       setWorkouts(finalWorkouts);
       backupLocal(finalExercises,finalWorkouts);
     } catch (err) {
       console.error('Supabase sync:',err);
       if (!cancelled) notify('Error de sincronización: '+(err.message || 'revisa la configuración'));
     } finally {
       if (!cancelled) { setSyncing(false); setAuthLoading(false); }
     }
   };
   sync();
   return () => { cancelled=true; };
 },[session?.user?.id]);

 useEffect(() => {
   if (!session?.user?.id) return;
   let cancelled = false;
   const loadCards = async () => {
     try {
       const [{data,error}, nextCatalogs] = await Promise.all([
         supabase.from('exercise_cards').select('*'),
         loadClassificationCatalogs(supabase)
       ]);
       if (error) throw error;
       const normalized = await loadCardClassifications(supabase, session.user.id, nextCatalogs);
       if (cancelled) return;
       setCatalogs(nextCatalogs);
       setCardsError('');
       setCards(Object.fromEntries((data || []).map(row => {
         const legacy = row.card || {};
         const classification = normalized[row.key];
         const card = classification ? { ...legacy, ...classification } : {
           ...legacy,
           region: Array.isArray(legacy.region) ? legacy.region : (legacy.region ? [legacy.region] : []),
           secondary: Array.isArray(legacy.secondary) ? legacy.secondary : (legacy.secondary ? [legacy.secondary] : []),
           transfer: Array.isArray(legacy.transfer) ? legacy.transfer : (legacy.transfer ? [legacy.transfer] : []),
         };
         return [row.key, { ...card, name: row.name }];
       })));
     } catch (err) {
       if (cancelled) return;
       console.error('Clasificación normalizada:', err);
       setCardsError(err.message || 'No se pudo cargar la clasificación normalizada');
     }
   };
   loadCards();
   return () => { cancelled=true; };
 },[session?.user?.id]);

 const apart = useMemo(()=>Object.values(cards).filter(c=>c.own).map(c=>c.name),[cards]);
 const index = useMemo(()=>{setUserRules(workouts,apart);return buildIndex(workouts)},[workouts,apart]);
 // El uso de la ficha define el grupo del ejercicio.
 const allExercises = useMemo(()=>{setUserRules(workouts,apart);return buildLibrary(workouts,exercises).map(e=>{const c=savedCard(e,cards);return c?{...e,group:groupOfUse(c.use)}:e})},[workouts,exercises,cards,apart]);
 const library = useMemo(()=>allExercises.filter(e=>!e.hidden),[allExercises]);
 const names = useMemo(()=>savedNames(library),[library]);
 const done = useMemo(()=>doneWorkouts(workouts),[workouts]);
 const engineList = useMemo(()=>candidates(library,e=>savedCard(e,cards),workouts),[library,cards,workouts]);
 const totalUses = useMemo(()=>[...index.values()].reduce((a,o)=>a+o.sessions,0),[index]);
 const levels = session?.user?.user_metadata?.training_levels || {};
 const stats=GROUPS.map(g=>({name:g,count:library.filter(e=>e.group===g).reduce((n,e)=>n+e.uses,0)}));

 const saveWorkout = async (w) => {
   const {error}=await supabase.from('workouts').insert(mapWorkoutToDb(w,session.user.id));
   if(error) { notify('No se pudo guardar: '+error.message); return false; }
   const next=[...workouts,w]; setWorkouts(next); backupLocal(exercises,next);
   notify('Entrenamiento guardado en la nube'); return true;
 };
 const markDone = async (w) => {
   const items=w.items.map(({planned,...i})=>i);
   const date=w.date>todayISO()?todayISO():w.date;
   const {data,error}=await supabase.from('workouts').update({items,workout_date:date}).eq('id',w.id).select();
   if(error||!data?.length) return notify('No se pudo actualizar: '+(error?.message||'sin permiso de edición'));
   const next=workouts.map(x=>x.id===w.id?{...x,items,date}:x); setWorkouts(next); backupLocal(exercises,next);
   notify('Marcado como realizado');
 };
 const updateWorkout = async (w) => {
   const {data,error}=await supabase.from('workouts').update({title:w.title,workout_date:w.date,duration:w.duration,notes:w.notes,items:w.items}).eq('id',w.id).select();
   if(error||!data?.length) { notify('No se pudo actualizar: '+(error?.message||'sin permiso de edición')); return false; }
   const next=workouts.map(x=>x.id===w.id?w:x); setWorkouts(next); backupLocal(exercises,next);
   notify('Cambios guardados'); return true;
 };
 const removeWorkout = async (w) => {
   if(!confirm(`¿Eliminar "${w.title}" (${w.date})?`)) return;
   const {data,error}=await supabase.from('workouts').delete().eq('id',w.id).select();
   if(error||!data?.length) return notify('No se pudo eliminar: '+(error?.message||'sin permiso de borrado'));
   const next=workouts.filter(x=>x.id!==w.id); setWorkouts(next); backupLocal(exercises,next);
   notify('Entrenamiento eliminado');
 };
 // Niveles de progresión: se guardan en los metadatos del usuario de Supabase.
 const setLevel = async (id,value) => {
   const next={...levels}; if(value===null) delete next[id]; else next[id]=value;
   const {data,error}=await supabase.auth.updateUser({data:{training_levels:next}});
   if(error) return notify('No se pudo guardar el nivel: '+error.message);
   setSession(s=>({...s,user:data.user}));
 };

 const applyChanges = async (changed, message, rows=exercises) => {
   const saved=[];
   for(const w of changed){
     const {data,error}=await supabase.from('workouts').update({items:w.items}).eq('id',w.id).select();
     if(error||!data?.length){ notify('No se completó el cambio: '+(error?.message||'sin permiso de edición')); break; }
     saved.push(w);
   }
   const next=workouts.map(w=>saved.find(x=>x.id===w.id)||w); setWorkouts(next); backupLocal(rows,next);
   if(saved.length===changed.length){ notify(message); return true; }
   return false;
 };
 const deleteRows = async (rows) => {
   if(!rows.length) return true;
   const ids=rows.map(r=>r.id);
   const {data,error}=await supabase.from('exercises').delete().in('id',ids).select();
   if(error||!data?.length){ notify('No se pudo eliminar: '+(error?.message||'sin permiso de borrado')); return false; }
   const next=exercises.filter(x=>!ids.includes(x.id)); setExercises(next); backupLocal(next,workouts);
   return true;
 };
 const mergeExercises = async (from,to) => {
   if(!confirm(`"${from.name}" pasará a contarse como "${to.name}". ¿Unificar?`)) return;
   // La fila repetida de la biblioteca se borra; el texto de cada clase se conserva.
   if(await applyChanges(mergeChanges(workouts,from,to),'Ejercicios unificados')) await deleteRows(from.rows);
 };
 const saveCard = async (entry,card) => {
   try {
     // La ficha padre debe existir antes de insertar su clasificación (FK card_fkey).
     const {error}=await supabase.from('exercise_cards').upsert({user_id:session.user.id,key:entry.key,name:entry.name,card,updated_at:new Date().toISOString()},{onConflict:'user_id,key'});
     if(error) throw error;
     await saveCardClassifications(supabase,session.user.id,[{key:entry.key,card}]);
     setCards(c=>({...c,[entry.key]:{...card,name:entry.name}}));
     notify('Ficha guardada en la clasificación normalizada');
     return true;
   } catch(error) { notify('No se pudo guardar la ficha: '+error.message); return false; }
 };
 const upsertCards = async list => {
   try {
     if(!list.length) return true;
     // Crear/actualizar primero los registros padre para satisfacer las claves foráneas.
     const rows=list.map(x=>({user_id:session.user.id,key:x.key,name:x.name,card:x.card,updated_at:new Date().toISOString()}));
     const {error}=await supabase.from('exercise_cards').upsert(rows,{onConflict:'user_id,key'});
     if(error) throw error;
     await saveCardClassifications(supabase,session.user.id,list);
     setCards(c=>({...c,...Object.fromEntries(list.map(x=>[x.key,{...x.card,name:x.name}]))}));
     return true;
   } catch(error) { notify('No se pudieron guardar las fichas: '+error.message); return false; }
 };
 const deleteCard = async key => {
   const {error}=await supabase.from('exercise_cards').delete().eq('key',key);
   if(!error) setCards(c=>{const n={...c}; delete n[key]; return n;});
 };
 const newRows = list => list.map(x=>({id:crypto.randomUUID(),name:x.name,category:groupOfUse(x.card.use),pattern:x.card.pattern,muscles:x.card.primary,equipment:'',level:'Todos'}));
 const addRows = async rows => {
   if(!rows.length) return true;
   const {error}=await supabase.from('exercises').insert(rows.map(r=>({...r,user_id:session.user.id})));
   if(error){ notify('No se pudieron guardar los ejercicios: '+error.message); return false; }
   const next=[...exercises,...rows]; setExercises(next); backupLocal(next,workouts);
   return true;
 };
 const addCard = async (name,card) => {
   setUserRules(workouts,card.own?[...apart,name]:apart);
   const key=canonicalOf(name)?.key;
   if(!key){ notify('Ese nombre no se reconoce como ejercicio'); return false; }
   if(!await upsertCards([{key,name,card}])) return false;
   if(!await addRows(newRows([{name,card}]))) return false;
   notify('Ejercicio agregado con su ficha');
   return true;
 };
 const importCards = async data => {
   if(cardsError){ notify('No se pueden guardar fichas: '+cardsError); return; }
   setUserRules(workouts); // sin reglas previas, para detectar de nuevo los nombres que chocan
   const items=planImport(data);
   const names=[...apart,...items.filter(i=>i.card.own).map(i=>i.name)];
   setUserRules(workouts,names);
   const byKey=new Map(items.map(i=>[canonicalOf(i.name)?.key,i]).filter(([k])=>k));
   const list=[...byKey].map(([key,i])=>({...i,key}));
   const existing=new Set(buildLibrary(workouts,exercises).filter(e=>!e.hidden).map(e=>e.key));
   const replaced=list.filter(x=>cards[x.key]).length, added=list.filter(x=>!existing.has(x.key));
   if(!confirm(`Se cargarán ${list.length} fichas: ${added.length} ejercicios nuevos y ${replaced} fichas ya guardadas que se reemplazan. ¿Continuar?`)) return;
   if(!await upsertCards(list) || !await addRows(newRows(added))) return;
   notify(`${list.length} fichas cargadas`);
 };
 const readCardFile = async file => {
   try {
     const data=JSON.parse(await file.text());
     if(!isCardFile(data)) return notify('Ese archivo no tiene fichas de ejercicios');
     await importCards(data);
   } catch(e) { notify('No se pudo leer el archivo: '+e.message); }
 };
 const exportCards = () => {
   const data=toFile(library,e=>{const c=savedCard(e,cards);return {card:c||proposeCard(e),reviewed:!!c}});
   const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
   const a=document.createElement('a'); a.href=url; a.download=`ejercicios-biblioteca-${todayISO()}.json`; a.click();
   URL.revokeObjectURL(url);
 };
 const splitExercise = (entry,variant) => applyChanges(splitChanges(workouts,entry,variant),'Ejercicio separado');
 const changeGroup = async (entry,group) => {
   const current=savedCard(entry,cards);
   if(current && groupOfUse(current.use)!==group && !await upsertCards([{key:entry.key,name:entry.name,card:{...current,use:group}}])) return;
   if(entry.rows.length){
     const ids=entry.rows.map(r=>r.id);
     const {data,error}=await supabase.from('exercises').update({category:group}).in('id',ids).select();
     if(error||!data?.length) return notify('No se pudo cambiar el grupo: '+(error?.message||'sin permiso de edición'));
     const next=exercises.map(x=>ids.includes(x.id)?{...x,category:group}:x); setExercises(next); backupLocal(next,workouts);
   }
   await applyChanges(groupChanges(workouts,entry,group),'Grupo actualizado');
 };
 const renameEntry = async (entry,name,rewriteText) => {
   const key=canonicalOf(name)?.key;
   if(!key){ notify('Ese nombre no se reconoce como ejercicio'); return false; }
   if(key!==entry.key && allExercises.some(e=>e.key===key)){ notify('Ya existe ese ejercicio: usa "Es el mismo ejercicio que…"'); return false; }
   if(entry.rows.length){
     const ids=entry.rows.map(r=>r.id);
     const {data,error}=await supabase.from('exercises').update({name}).in('id',ids).select();
     if(error||!data?.length){ notify('No se pudo cambiar el nombre: '+(error?.message||'sin permiso de edición')); return false; }
   }
   const rows=exercises.map(x=>entry.rows.some(r=>r.id===x.id)?{...x,name}:x); setExercises(rows);
   const changed=renameChanges(workouts,entry,name,rewriteText);
   if(!changed.length){ backupLocal(rows,workouts); notify('Nombre actualizado'); return true; }
   return applyChanges(changed,'Nombre actualizado',rows);
 };
 const hideEntry = async (entry) => {
   if(await deleteRows(entry.rows)) await applyChanges(hideChanges(workouts,entry),'Quitado de la biblioteca',exercises.filter(x=>!entry.rows.some(r=>r.id===x.id)));
 };
 const removeEntry = async (entry) => {
   const changed=removeChanges(workouts,entry);
   const text=changed.length?`Se borrará "${entry.name}" de ${changed.length} clase(s). No se puede deshacer. ¿Continuar?`:`¿Eliminar "${entry.name}" de la biblioteca?`;
   if(!confirm(text) || !await deleteRows(entry.rows)) return;
   if(cards[entry.key]) await deleteCard(entry.key);
   if(changed.length) await applyChanges(changed,'Ejercicio eliminado',exercises.filter(x=>!entry.rows.some(r=>r.id===x.id)));
   else notify('Ejercicio eliminado');
 };

 const signIn = async (ev) => {
   ev.preventDefault(); setAuthMessage(''); setAuthLoading(true);
   try {
     if (authMode==='signup') {
       const {data,error}=await supabase.auth.signUp({email,password});
       if(error) throw error;
       if(data.session) setSession(data.session);
       else setAuthMessage('Cuenta creada. Revisa tu correo para confirmar el registro y luego inicia sesión.');
     } else {
       const {data,error}=await supabase.auth.signInWithPassword({email,password});
       if(error) throw error;
       setSession(data.session);
     }
   } catch(err) { setAuthMessage(err.message || 'No se pudo autenticar.'); }
   finally { setAuthLoading(false); }
 };
 const signOut = async () => { const {error}=await supabase.auth.signOut(); if(error) notify(error.message); };


 const addWorkout = async () => {
   if(!newW.title.trim()) return notify('Escribe el nombre del entrenamiento');
   const items=selected.map(({key,...x})=>x);
   if(newW.wod.trim()) items.push({exerciseId:'custom-'+crypto.randomUUID(),name:newW.wod,category:'WOD',sets:newW.wodSets,reps:newW.wodReps||'Según programación'});
   const w={...newW,id:crypto.randomUUID(),duration:Number(newW.duration)||0,items};
   const {error}=await supabase.from('workouts').insert(mapWorkoutToDb(w,session.user.id));
   if(error) return notify('No se pudo guardar: '+error.message);
   const next=[...workouts,w]; setWorkouts(next); backupLocal(exercises,next);
   setNewW({title:'',date:todayISO(),duration:60,notes:'',wod:'',wodReps:'',wodSets:'1'});
   setSelected([]);setShowForm(false);notify('Entrenamiento guardado en la nube');
 };
 const exportJSON=()=>{
   const blob=new Blob([JSON.stringify({version:1,product:'Antologia Box Training Manager',exportedAt:new Date().toISOString(),exercises,workouts},null,2)],{type:'application/json'});
   const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='antologia-training-manager-backup.json';a.click();URL.revokeObjectURL(a.href);
 };
 const importJSON=async(files)=>{
   if(!files.length)return;
     try {
       const all=await Promise.all(files.map(async f=>JSON.parse(await f.text())));
       if(isCardFile(all[0])) return await importCards(all[0]);
       let d=all[0];
       if(all.length>1){
         d={sessions:all.flatMap(x=>x.sessions||(x.workouts?[]:[x]).flat()),levels:Object.assign({},...all.map(x=>x.levels))};
         if(all.some(x=>x.workouts))throw Error('los respaldos completos se importan de uno en uno');
       }
       if(!Array.isArray(d.exercises)||!Array.isArray(d.workouts)){
         // Respaldo del Box Trainer anterior (index.html)
         const keys=new Set(workouts.map(workoutKey));
         const found=legacyWorkouts(d);
         if(!found.length)throw Error('formato no reconocido');
         const fresh=found.filter(w=>{const k=workoutKey(w);if(keys.has(k))return false;keys.add(k);return true;});
         if(fresh.length){
           const {error}=await supabase.from('workouts').insert(fresh.map(w=>mapWorkoutToDb(w,session.user.id)));
           if(error)throw error;
           const next=[...workouts,...fresh];setWorkouts(next);backupLocal(exercises,next);
         }
         if(d.levels){
           const {data,error}=await supabase.auth.updateUser({data:{training_levels:{...d.levels,...levels}}});
           if(error)throw error;
           setSession(s=>({...s,user:data.user}));
         }
         return notify(`Importadas ${fresh.length} · duplicadas ${found.length-fresh.length}`);
       }
       const {error:ee}=await supabase.from('exercises').upsert(d.exercises.map(e=>({...e,user_id:session.user.id})),{onConflict:'id'});
       if(ee)throw ee;
       const {error:we}=await supabase.from('workouts').upsert(d.workouts.map(w=>mapWorkoutToDb(w,session.user.id)),{onConflict:'id'});
       if(we)throw we;
       const [{data:ex,error:exErr},{data:wo,error:woErr}]=await Promise.all([
         supabase.from('exercises').select('*').order('created_at',{ascending:true}),
         supabase.from('workouts').select('*').order('workout_date',{ascending:false})
       ]);
       if(exErr)throw exErr;if(woErr)throw woErr;
       const mapped=(wo||[]).map(mapWorkoutFromDb);
       setExercises(ex||[]);setWorkouts(mapped);backupLocal(ex||[],mapped);
       notify('Respaldo importado a Supabase');
     } catch(err) { notify('No se pudo importar: '+(err.message||'JSON no válido')); }
 };
 const nav=[['Inicio',LayoutDashboard],['Biblioteca',Library],['Generador',Wand2],['Entrenamientos',CalendarDays],['Seguimiento',BarChart3]];

 if(authLoading && !session) return <div className="app-shell"><div className="auth-screen"><div className="auth-card"><div className="brand-mark">AB</div><h2>Conectando con Supabase</h2><p>Verificando sesión...</p></div></div></div>;
 if(!session) return <div className="app-shell"><div className="auth-screen"><form className="auth-card" onSubmit={signIn}><div className="brand-mark">AB</div><span className="eyebrow">ANTOLOGIA BOX23 / TRAINING</span><h1>{authMode==='login'?'Iniciar sesión':'Crear cuenta'}</h1><p>Accede a tu biblioteca y a tus entrenamientos desde cualquier dispositivo.</p><label className="field"><span>Correo electrónico</span><div className="auth-input"><Mail size={17}/><input type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="correo@ejemplo.com"/></div></label><label className="field"><span>Contraseña</span><div className="auth-input"><Lock size={17}/><input type="password" required minLength={6} value={password} onChange={e=>setPassword(e.target.value)} placeholder="Mínimo 6 caracteres"/></div></label>{authMessage&&<p className="auth-message">{authMessage}</p>}<button className="primary-btn auth-submit" disabled={authLoading}>{authLoading?'Procesando...':authMode==='login'?'Entrar':'Crear cuenta'}</button><button type="button" className="text-btn auth-toggle" onClick={()=>{setAuthMode(authMode==='login'?'signup':'login');setAuthMessage('')}}>{authMode==='login'?'¿Primera vez? Crear cuenta':'Ya tengo cuenta. Iniciar sesión'}</button></form></div></div>;

 return <div className="app-shell">
  <aside className="sidebar"><div className="brand"><div className="brand-mark">AB</div><div><b>ANTOLOGIA BOX</b><small>TRAINING MANAGER</small></div></div><div className="side-label">GESTIÓN</div>{nav.map(([n,I])=><button key={n} className={'nav-item '+(tab===n?'active':'')} onClick={()=>setTab(n)}><I size={18}/>{n}<ChevronRight size={15} className="nav-arrow"/></button>)}<div className="side-bottom"><div className="status-dot"/> <span>{syncing?'Sincronizando...':'Conectado a Supabase'}</span></div></aside>
  <main className="main"><header className="topbar"><div><span className="eyebrow">ANTOLOGIA BOX23 / TRAINING</span><h1>{tab}</h1></div><div className="top-actions"><button className="icon-btn" title="Exportar respaldo" onClick={exportJSON}><Download size={17}/></button><label className="icon-btn" title="Importar respaldo"><Upload size={17}/><input hidden multiple type="file" accept=".json,application/json" onChange={e=>{importJSON([...e.target.files]);e.target.value=''}}/></label><button className="icon-btn" title="Cerrar sesión" onClick={signOut}><LogOut size={17}/></button><div className="avatar">AB</div></div></header>
  {tab==='Inicio'&&<><section className="welcome"><div><span className="eyebrow mint">PANEL DE CONTROL</span><h2>Entrena con intención.<br/><em>Programa con datos.</em></h2><p>Tu centro de programación, biblioteca y análisis de entrenamientos.</p></div><Activity size={84} strokeWidth={1.1}/></section><section className="stat-grid"><Stat icon={CalendarDays} label="Clases realizadas" value={done.length}/><Stat icon={Dumbbell} label="Ejercicios en biblioteca" value={library.length}/><Stat icon={TrendingUp} label="Usos registrados" value={totalUses}/><Stat icon={Clock3} label="Duración promedio" value={done.length?Math.round(done.reduce((a,w)=>a+Number(w.duration||0),0)/done.length)+' min':'—'}/></section><section className="neglected-grid">{neglectedMain(index).map(g=><Neglected key={g.kind} {...g}/>)}</section><div className="content-grid"><section className="panel"><div className="panel-head"><div><span className="eyebrow">HISTORIAL</span><h3>Entrenamientos recientes</h3></div><button className="text-btn" onClick={()=>setTab('Entrenamientos')}>Ver todos <ChevronRight size={15}/></button></div>{done.slice().sort((a,b)=>b.date.localeCompare(a.date)).slice(0,5).map(w=><div className="workout-row" key={w.id}><div className="date-chip"><b>{new Date(w.date+'T12:00:00').getDate()}</b><small>{new Date(w.date+'T12:00:00').toLocaleDateString('es-CO',{month:'short'})}</small></div><div className="grow"><b>{w.title}</b><small>{w.items.length} ejercicios · {w.duration} min</small></div><ChevronRight size={17}/></div>)}{!workouts.length&&<Empty text="Aún no hay entrenamientos registrados."/>}</section><section className="panel"><div className="panel-head"><div><span className="eyebrow">DISTRIBUCIÓN</span><h3>Uso por grupo</h3></div></div>{stats.map(s=><div className="bar-row" key={s.name}><div><span>{s.name}</span><b>{s.count}</b></div><div className="bar"><i style={{width:(s.count/Math.max(...stats.map(x=>x.count),1)*100)+'%'}}/></div></div>)}</section></div></>}
  {tab==='Biblioteca'&&<><LibraryView catalogs={catalogs} library={library} onImport={readCardFile} onExport={exportCards} cards={cards} cardsError={cardsError} onCard={saveCard} onMerge={mergeExercises} onSplit={splitExercise} onGroup={changeGroup} onRename={renameEntry} onHide={hideEntry} onRemove={removeEntry}/><AddExercise catalogs={catalogs} library={library} canSave={!cardsError && !!catalogs} error={cardsError} onAdd={addCard}/></>}
  {tab==='Entrenamientos'&&<><div className="page-actions"><div><span className="eyebrow">REGISTRO HISTÓRICO</span><h2>Clases y WODs</h2></div><button className="primary-btn" onClick={()=>setShowForm(!showForm)}><Plus size={17}/> Nuevo entrenamiento</button></div>{showForm&&<section className="panel form-panel"><div className="panel-head"><h3>Nuevo entrenamiento</h3><button className="mini-icon" onClick={()=>setShowForm(false)}><X size={17}/></button></div><div className="form-grid"><Field label="Nombre de la clase"><input value={newW.title} onChange={e=>setNewW({...newW,title:e.target.value})} placeholder="Ej. Clean and Jerk"/></Field><Field label="Fecha"><input type="date" value={newW.date} onChange={e=>setNewW({...newW,date:e.target.value})}/></Field><Field label="Duración (min)"><input type="number" value={newW.duration} onChange={e=>setNewW({...newW,duration:e.target.value})}/></Field><Field label="Notas"><input value={newW.notes} onChange={e=>setNewW({...newW,notes:e.target.value})} placeholder="Objetivo o indicaciones"/></Field></div><div className="select-exercises"><b>Agregar ejercicios de biblioteca</b>{byGroup(library).map(g=><div key={g.group}><div className="pick-title">{g.group}</div><div className="pick-list">{g.list.map(e=><label key={e.key}><input type="checkbox" checked={selected.some(s=>s.key===e.key)} onChange={ev=>setSelected(ev.target.checked?[...selected,{key:e.key,exerciseId:e.rows[0]?.id||'custom-'+e.key,name:e.name,category:SECTION_OF[e.group],sets:'1',reps:'Según programación'}]:selected.filter(s=>s.key!==e.key))}/><span>{e.name}</span><small>{e.uses} usos</small></label>)}</div></div>)}</div><div className="form-grid"><Field label="Movimiento WOD libre"><NameInput names={names} value={newW.wod} onChange={v=>setNewW(w=>({...w,wod:v}))} placeholder="Ej. 15 Clean and Jerks unbroken"/></Field><Field label="Rondas"><Stepper label="Rondas" value={newW.wodSets} onChange={v=>setNewW(w=>({...w,wodSets:v}))}/></Field><Field label="Repeticiones / tiempo"><input value={newW.wodReps} onChange={e=>setNewW({...newW,wodReps:e.target.value})}/></Field></div><button className="primary-btn" onClick={addWorkout}><Save size={17}/> Guardar entrenamiento</button></section>}<Workouts names={names} workouts={workouts} categories={CATS} onUpdate={updateWorkout} onMarkDone={markDone} onRemove={removeWorkout} notify={notify} onPDF={w=>downloadWorkoutPDF(w).catch(e=>notify('No se pudo generar el PDF: '+e.message))}/></>}
  {tab==='Generador'&&<Generator names={names} workouts={workouts} library={engineList} index={index} exercises={exercises} onSave={saveWorkout} notify={notify}/>}
  {tab==='Seguimiento'&&<Tracking workouts={workouts} index={index} library={allExercises} levels={levels} onLevel={setLevel}/>}
  <footer>ANTOLOGIA BOX23 <span>TRAINING MANAGER · MVP 0.2</span></footer></main>{toast&&<div className="toast">{toast}</div>}
 </div>;
}
function Stat({icon:I,label,value}){return <div className="stat-card"><div className="stat-icon"><I size={20}/></div><div><b>{value}</b><span>{label}</span></div></div>}
function Neglected({label,list,never}){
 const [top,...rest]=list;
 return <div className="panel neglected"><span className="eyebrow">{label.toUpperCase()} · MÁS TIEMPO SIN HACER</span>
  {top?<><h3>{top.name}</h3><b>{top.days} {top.days===1?'día':'días'}</b><small>Última vez: {fmtDate(top.last)}</small>{rest.map(x=><small key={x.id}>{x.name} · {x.days} d</small>)}</>:<small>Sin registros todavía.</small>}
  {never.length>0&&<details><summary>Sin registro ({never.length})</summary><small>{never.join(' · ')}</small></details>}
 </div>;
}
function Field({label,children}){return <label className="field"><span>{label}</span>{children}</label>}
function Empty({text}){return <div className="empty">{text}</div>}
export default App;
