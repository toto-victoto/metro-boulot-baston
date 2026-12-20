<script setup lang="ts">
import {ref,computed,watch,onUnmounted} from 'vue';
import StatText from './StatText.vue';
import {catalog,presets,terrains} from './game/catalog';
import {validateDeck,matchResult,type Visibility} from './game/deck';
import {fromIds,startMatch,hands,ai,play,type Match,type GameCard} from './game/match';
import {newAdventure,ownsDeck,openBooster,starterIds,bosses,encounters,recordEncounter} from './game/adventure';
const params=new URLSearchParams(location.search);
const adventure=params.get('mode')==='aventure';
const storageKey=adventure?'mbb-adventure-v2':'mbb-deck';
const progress=ref(newAdventure());
const revealed=ref<string[]>([]);
const ids=ref<string[]>([...(adventure?starterIds:presets[0]!.ids)]);
const deckName=ref(adventure?'Premiers pas':presets[0]!.name);
const shareStatus=ref('');
try { if(adventure){if(params.get('reset')==='1'){localStorage.removeItem(storageKey);const url=new URL(location.href);url.searchParams.delete('reset');history.replaceState(null,'',url);}const data=JSON.parse(localStorage.getItem(storageKey)||'null');if(data?.progress){progress.value=data.progress;if(Array.isArray(data.ids)&&ownsDeck(progress.value,data.ids)&&data.ids.every((id:string)=>catalog.some(c=>c.id===id))){ids.value=data.ids;deckName.value=data.name||presets[0]!.name;}}}else{ const raw=new URLSearchParams(location.hash.slice(1)).get('deck'); if(raw){const data=JSON.parse(raw);if(Array.isArray(data.ids)&&validateDeck(fromIds(data.ids))){ids.value=data.ids;deckName.value=String(data.name||'Deck partagé').slice(0,80);}}else{const data=JSON.parse(localStorage.getItem('mbb-deck')||'null');if(data&&validateDeck(fromIds(data.ids))){ids.value=data.ids;deckName.value=data.name;}}} } catch {}
function save(){try{localStorage.setItem(storageKey,JSON.stringify({ids:ids.value,name:deckName.value,...(adventure?{progress:progress.value}:{})}));}catch{}}
async function share(){const url=new URL(location.href);url.hash=new URLSearchParams({deck:JSON.stringify({ids:ids.value,name:deckName.value})}).toString();try{await navigator.clipboard.writeText(url.href);shareStatus.value='Lien copié';}catch{shareStatus.value=url.href;}}
const visibility=ref<Visibility>('open-hand');
const match=ref<Match|null>(null);
const hand=ref<ReturnType<typeof hands>|null>(null);
const picked=ref<number[]>([]);
const drawRound=ref(0);
const result=ref<ReturnType<typeof play>|null>(null);
const inspected=ref<GameCard|null>(null);
function inspect(id:string){inspected.value=[...catalog,...bosses].find(c=>c.id===id)??null;if(result.value)paused.value=true;}
const step=ref(0), paused=ref(false), rate=ref(1);
const frame=computed(()=>result.value?.result.frames[step.value]);
const replayDone=computed(()=>!result.value||step.value>=result.value.result.frames.length-1);
let timer:ReturnType<typeof setTimeout>|undefined;
function stopTimer(){if(timer!==undefined)clearTimeout(timer);timer=undefined;}
function tick(){stopTimer();if(paused.value||replayDone.value)return;timer=setTimeout(()=>{step.value++;tick();},(frame.value?.kind==='attack'?650:frame.value?.effect?950:450)/rate.value);}
function restart(){step.value=0;paused.value=false;tick();}
function skipReplay(){stopTimer();step.value=Math.max(0,(result.value?.result.frames.length??1)-1);}
watch([paused,rate],tick);
onUnmounted(stopTimer);
const deck=computed(()=>fromIds(ids.value));
watch([ids,deckName],save,{deep:true});
const locked=computed(()=>adventure&&!!progress.value.locked);
const encounter=computed(()=>encounters[progress.value.stage]);
function restartChapter(){if(!confirm('Recommencer le chapitre ? Les cartes acquises sont conservées.'))return;progress.value.stage=0;progress.value.locked=null;save();}
const valid=computed(()=>validateDeck(deck.value)&&(!adventure||ownsDeck(progress.value,ids.value)));
const starterPreset={name:'Premiers pas',ids:[...starterIds]};
const availablePresets=computed(()=>(adventure?[starterPreset,...presets]:presets).filter(p=>!adventure||ownsDeck(progress.value,p.ids)));
const visibleCatalog=computed(()=>catalog.filter(c=>(!adventure||progress.value.owned[c.id])&&(!familyFilter.value||familyOf(c.id)===familyFilter.value)));
function unpack(){revealed.value=openBooster(progress.value);save();}
watch(progress,save,{deep:true});
const finished=computed(()=>match.value?matchResult(match.value.score):null);
const terrainThemes:Record<string,string>={metro:'transport',chatelet:'transport',gare:'transport',piste:'mobility',rivoli:'mobility',zone30:'mobility',terrasse:'cafe',montaigne:'luxury',plages:'public',republique:'revolt',periph:'chaos',travaux:'chaos'};
const characterThemes:Record<string,string>={controleur:'transport',rat:'transport',escalator:'transport',banlieusard:'chaos',cycliste:'mobility',livreur:'mobility',trottinetteur:'mobility',joggeur:'mobility',bobo:'cafe',serveur:'cafe',bourgeoise:'luxury',bourgeois:'luxury',immo:'luxury',startup:'luxury',pigeon:'public',touriste:'public',titi:'public',syndicaliste:'revolt',raleur:'revolt',presse:'chaos',vtc:'chaos'};
const familyNames:Record<string,string>={transport:'Métropolitains',mobility:'Écolos',cafe:'Bons Vivants',luxury:'CSP++',revolt:'Révoltés',public:'Débrouillards',chaos:'Galériens'};
const familyFilter=ref('');
const familyOf=(id:string)=>characterThemes[id]||terrainThemes[id]||'';
const terrainChanged=ref(false);
const terrain=computed(()=>terrains.find(t=>t.id===match.value?.terrain));
function add(id:string){if(locked.value||ids.value.length>=6||adventure&&!ownsDeck(progress.value,[...ids.value,id]))return;const count=ids.value.filter(x=>x===id).length;if(count>=2||count===1&&new Set(ids.value).size!==ids.value.length)return;ids.value.push(id);}
function next(){stopTimer();if(!match.value)return;terrainChanged.value=false;drawRound.value++;hand.value=hands(match.value);picked.value=[];result.value=null;}
function start(){if(!valid.value)return;if(adventure){const e=encounter.value;if(!e)return;progress.value.locked??=[...ids.value];ids.value=[...progress.value.locked];match.value={player:fromIds(ids.value),enemy:e.ids.map(id=>bosses.find(b=>b.id===id)??fromIds([id])[0]!),terrain:e.terrain,score:[0,0]};save();}else match.value=startMatch(ids.value);next();}
function toggle(i:number){const at=picked.value.indexOf(i);if(at>=0)picked.value.splice(at,1);else if(picked.value.length<3)picked.value.push(i);}
function fight(){if(!match.value||!hand.value||result.value)return;const enemy=adventure&&progress.value.stage<2?hand.value.enemy.map((_,i)=>i).slice(0,3):ai(hand.value.enemy,adventure&&progress.value.stage<5?null:visibility.value==='open-hand'?hand.value.player:null,match.value.terrain);const previousTerrain=match.value.terrain;result.value=play(match.value,hand.value,picked.value,enemy);match.value=result.value.match;terrainChanged.value=previousTerrain!==match.value.terrain;const winner=matchResult(match.value.score);if(adventure&&winner){recordEncounter(progress.value,winner);save();}restart();}
const symbols:Record<string,string>={'boss-pigeon':'🐦','boss-roi':'👑',raleur:'😤',titi:'🧢',joggeur:'🏃',banlieusard:'🚆',bourgeois:'🎩',trottinetteur:'🛴',bobo:'☕',bourgeoise:'👜',cycliste:'🚲',pigeon:'🐦',serveur:'🍽️',startup:'💻',controleur:'🎫',touriste:'📷',syndicaliste:'📢',livreur:'🛵',presse:'⌚',vtc:'🚕',rat:'🐀',escalator:'🚶',immo:'🏠',metro:'🚇',piste:'🚲',terrasse:'☕',chatelet:'Ⓜ',republique:'🏛️',montaigne:'💎',periph:'🚗',plages:'🏖️',gare:'🚉',travaux:'🚧',zone30:'30',rivoli:'🚦'};
async function exportDeck(){
 const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1350;
 const ctx=canvas.getContext('2d');if(!ctx)return;
 ctx.fillStyle='#f4efe4';ctx.fillRect(0,0,1080,1350);ctx.fillStyle='#173c50';ctx.fillRect(0,0,1080,220);
 ctx.fillStyle='white';ctx.font='bold 48px sans-serif';ctx.fillText('MÉTRO, BOULOT, BASTON',50,75,980);
 ctx.font='bold 64px sans-serif';ctx.fillText(deckName.value,50,165,980);
 deck.value.forEach((c,i)=>{const x=40+(i%2)*510,y=250+Math.floor(i/2)*350;ctx.fillStyle=c.type==='terrain'?'#dce9d9':'#fffaf0';ctx.fillRect(x,y,490,325);ctx.strokeStyle='#173c50';ctx.lineWidth=3;ctx.strokeRect(x,y,490,325);ctx.fillStyle='#173c50';ctx.font='80px sans-serif';ctx.fillText(symbols[c.id]||'◆',x+25,y+105);ctx.font='bold 30px sans-serif';ctx.fillText(c.name,x+25,y+165,440);ctx.font='24px sans-serif';ctx.fillText(stats(c).replaceAll("🥊","ATQ").replaceAll("🥖","PV").replaceAll("🚇","VIT"),x+25,y+210,440);const words=description(c).replaceAll('🥊','ATQ').replaceAll('🥖','PV').replaceAll('🚇','VIT').split(' ');let line='',yy=y+250;for(const w of words){if(ctx.measureText(line+' '+w).width>440){ctx.fillText(line,x+25,yy);yy+=28;line=w;}else line+=(line?' ':'')+w;}ctx.fillText(line,x+25,yy);});
 const blob=await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,'image/png'));if(!blob)return;const url=URL.createObjectURL(blob);const link=document.createElement('a');link.href=url;link.download='metro-boulot-baston.png';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function statIcons(s:string){return s.replace(/\+(\d+) dégâts/g,'−$1 🥖 supplémentaires').replace(/(?<![\d+−-])(\d+) dégâts/g,'−$1 🥖').replace(/\bATQ\b/g,'🥊').replace(/\bPV\b/g,'🥖').replace(/\bVIT\b/g,'🚇');}
function description(c:GameCard){return c.type==='character'&&c.ability==='Sans capacité spéciale.'?'':statIcons(c.type==='character'?c.ability:c.effect);}
function trigger(s:string){return s.includes(' : ')?(s.split(' : ')[0]??''):'';}
function effectText(s:string){return s.includes(' : ')?s.slice(s.indexOf(' : ')+3):s;}
function stats(c:GameCard){return c.type==='character'?'🥊 '+c.attack+' · 🥖 '+c.hp+' · 🚇 '+c.speed:'TERRAIN';}
function reset(){inspected.value=null;stopTimer();match.value=null;hand.value=null;result.value=null;}
</script>
<template>
<header><small>LE JEU DE CARTES PARISIEN</small><h1>Métro, Boulot, Baston</h1></header>
<main v-if="!match">
<nav class="mode-nav"><a href="?mode=complete">Mode complet</a> · <a href="?mode=aventure">Aventure</a></nav>
<section v-if="adventure" class="adventure-panel"><h2>Chapitre 1 · Bienvenue à Paris</h2><p>{{locked?'Deck verrouillé pour le chapitre':'Prépare ton deck avant le chapitre'}}</p><ol><li v-for="(e,i) in encounters" :key="e.name">{{i<progress.stage?'✓ ':i===progress.stage?'▶ ':''}}{{e.name}}</li></ol><p v-if="!encounter">Chapitre terminé !</p><p v-else>Prochain adversaire : {{encounter.name}}</p><div v-if="encounter" class="reference-row"><button v-for="(id,i) in encounter.ids" :key="i" @click="inspect(id)">{{symbols[id]}} {{[...catalog,...bosses].find(c=>c.id===id)?.name}}</button></div><button v-if="locked||!encounter" @click="restartChapter">Recommencer le chapitre</button><p>{{Object.keys(progress.owned).length}} / {{catalog.length}} cartes découvertes · {{progress.wins}} victoire(s) / {{progress.played}} match(s)</p><progress :value="Object.keys(progress.owned).length" :max="catalog.length"></progress><p>{{progress.boosters.length}} booster(s) disponible(s)</p><button class="primary" :disabled="!progress.boosters.length" @click="unpack">Ouvrir un booster</button><div v-if="revealed.length" class="cards hand-row drawing" :key="revealed.join()"><article v-for="(id,i) in revealed" :key="id" class="card" :data-theme="terrainThemes[id]" :data-affinity="characterThemes[id]" :style="{'--draw-delay':i*150+'ms'}"><span class="portrait">{{symbols[id]}}</span><strong>{{catalog.find(c=>c.id===id)?.name}}</strong><small><StatText :value="stats(fromIds([id])[0]!)"/></small><span v-if="description(fromIds([id])[0]!)" class="ability-copy"><strong v-if="trigger(description(fromIds([id])[0]!))"><StatText :value="trigger(description(fromIds([id])[0]!))"/></strong><span><StatText :value="effectText(description(fromIds([id])[0]!))"/></span></span></article></div><p v-if="Object.keys(progress.owned).length===catalog.length">Collection découverte ! Les boosters restants complètent les doubles.</p></section>
<h2>Compose ton équipe</h2><p class="stat-legend"><StatText value="🥊 Attaque · 🥖 Vie · 🚇 Vitesse"/></p><label>Deck préconstruit <select :disabled="locked" :value="availablePresets.findIndex(p=>p.name===deckName&&p.ids.join()===ids.join())" @change="ids=[...availablePresets[Number(($event.target as HTMLSelectElement).value)]!.ids];deckName=availablePresets[Number(($event.target as HTMLSelectElement).value)]!.name"><option :value="-1" disabled>Deck personnalisé</option><option v-for="(p,i) in availablePresets" :key="p.name" :value="i">{{p.name}}</option></select></label>
<button v-if="adventure&&!locked" @click="ids=[...starterPreset.ids];deckName=starterPreset.name">Utiliser le deck de départ</button><label>Nom du deck <input :disabled="locked" v-model="deckName" maxlength="80"></label><button :disabled="!valid" @click="share">Partager le deck</button> <button :disabled="!valid" @click="exportDeck">Exporter en image</button><p class="share-status">{{shareStatus}}</p><p>{{ids.length}} / 6 cartes · une paire maximum</p>
<div class="cards"><button v-for="(c,i) in deck" :key="i" class="card" :class="c.type" :data-theme="terrainThemes[c.id]" :data-affinity="characterThemes[c.id]" @click="!locked&&ids.splice(i,1)"><span class="portrait" :data-card="c.id" aria-hidden="true">{{symbols[c.id] || '◆'}}</span><strong>{{c.name}}</strong><small><StatText :value="stats(c)"/></small><span v-if="description(c)" class="ability-copy"><strong v-if="trigger(description(c))"><StatText :value="trigger(description(c))"/></strong><span><StatText :value="effectText(description(c))"/></span></span><span v-if="!locked">Retirer</span></button></div>
<h3>{{adventure?'Ma collection':'Catalogue'}}</h3><div class="family-filter"><button :class="{active:!familyFilter}" @click="familyFilter=''">Toutes</button><button v-for="(name,key) in familyNames" :key="key" :data-affinity="key" :class="{active:familyFilter===key}" @click="familyFilter=key">{{name}}</button></div><div class="cards"><button v-for="c in visibleCatalog" :key="c.id" class="card" :class="c.type" :data-theme="terrainThemes[c.id]" :data-affinity="characterThemes[c.id]" @click="add(c.id)"><span class="portrait" :data-card="c.id" aria-hidden="true">{{symbols[c.id] || '◆'}}</span><strong>{{c.name}}</strong><small><StatText :value="stats(c)"/></small><span v-if="description(c)" class="ability-copy"><strong v-if="trigger(description(c))"><StatText :value="trigger(description(c))"/></strong><span><StatText :value="effectText(description(c))"/></span></span><small v-if="adventure">Possédées : {{progress.owned[c.id]}}</small></button></div>
<label>Visibilité <select v-model="visibility"><option value="open-hand">Main ouverte</option><option value="open-deck">Deck ouvert</option><option value="closed">Main fermée</option></select></label>
<button class="primary" :disabled="!valid||(adventure&&!encounter)" @click="start">{{adventure?(locked?'Continuer le chapitre':'Commencer le chapitre'):'Jouer'}}</button>
</main>
<main v-else class="match-environment" :data-theme="terrainThemes[match.terrain]">
<div class="score"><button @click="reset">Quitter</button><strong>Toi {{result&&!replayDone?match.score[0]-(result.result.winner!=='b'?1:0):match.score[0]}} — {{result&&!replayDone?match.score[1]-(result.result.winner!=='a'?1:0):match.score[1]}} Paris</strong></div>
<section class="terrain active-terrain" :key="match.terrain" :class="{'terrain-arrival':terrainChanged}"><small>{{terrainChanged?'NOUVEAU TERRAIN':'TERRAIN ACTIF'}}</small><h2>{{terrain?.name??"Rue parisienne"}}</h2><small>{{familyNames[familyOf(match.terrain)]}}</small><p class="ability-copy"><strong><StatText :value="trigger(statIcons(terrain?.effect??'Permanent : Aucun effet'))"/></strong><span><StatText :value="effectText(statIcons(terrain?.effect??''))"/></span></p></section>
<template v-if="hand && !result">
<h3>Adversaire</h3><div v-if="visibility!=='closed'" class="cards hand-row"><article v-for="(c,i) in (visibility==='open-hand'?hand.enemy:match.enemy)" :key="i" class="card" :class="c.type" :data-theme="terrainThemes[c.id]" :data-affinity="characterThemes[c.id]"><span class="portrait" :data-card="c.id" aria-hidden="true">{{symbols[c.id] || '◆'}}</span><strong>{{c.name}}</strong><small><StatText :value="stats(c)"/></small><span v-if="description(c)" class="ability-copy"><strong v-if="trigger(description(c))"><StatText :value="trigger(description(c))"/></strong><span><StatText :value="effectText(description(c))"/></span></span></article></div><p v-else>Cartes cachées</p>
<h3>Ta main</h3><p class="stat-legend"><StatText value="🥊 Attaque · 🥖 Vie · 🚇 Vitesse"/></p><p>Sélectionne jusqu'à trois cartes dans l'ordre souhaité.</p>
<div class="draw-deck" :key="'deck-'+drawRound" aria-hidden="true"><span>▤</span> Pioche · {{hand.player.length}} cartes</div><div class="cards hand-row drawing" :key="drawRound"><button v-for="(c,i) in hand.player" :key="i" :style="{'--draw-delay':i*110+'ms'}" class="card" :class="[c.type,{selected:picked.includes(i)}]" :data-theme="terrainThemes[c.id]" :data-affinity="characterThemes[c.id]" @click="toggle(i)"><span class="portrait" :data-card="c.id" aria-hidden="true">{{symbols[c.id] || '◆'}}</span><strong>{{c.name}}</strong><small><StatText :value="stats(c)"/></small><span v-if="description(c)" class="ability-copy"><strong v-if="trigger(description(c))"><StatText :value="trigger(description(c))"/></strong><span><StatText :value="effectText(description(c))"/></span></span><b v-if="picked.includes(i)">Position {{picked.indexOf(i)+1}}</b></button></div>
<p>{{picked.map(i=>hand!.player[i]!.name).join(' → ') || 'Aucune carte sélectionnée'}}</p><button class="primary" @click="fight">Révéler et combattre</button>
</template>
<template v-if="result">
<section v-if="frame" class="arena">
<div class="replay-controls"><button @click="paused=!paused" :disabled="replayDone">{{paused?'Reprendre':'Pause'}}</button><button @click="restart">Rejouer</button><button @click="paused=true;step=Math.max(0,step-1)" :disabled="step===0">←</button><button @click="paused=true;step++" :disabled="replayDone">→</button><button @click="skipReplay">Passer</button><label>Vitesse <select v-model.number="rate"><option :value="0.5">×0,5</option><option :value="1">×1</option><option :value="2">×2</option><option :value="4">×4</option></select></label></div>
<div class="arena-teams">
<div v-for="side in (['a','b'] as const)" :key="side" class="team" :class="side">
<div class="team-label">{{side==='a'?'Toi':'Paris'}}</div>
<TransitionGroup name="fighter" tag="div" class="fighters">
<article tabindex="0" role="button" @click="inspect(f.id)" @keydown.enter="inspect(f.id)" v-for="(f,i) in frame[side]" :key="f.key" class="fighter" :data-affinity="characterThemes[f.id]" :class="{front:i===0,priority:i===0&&(frame.initiative===side||frame.initiative==='both'),attacking:frame.actor===f.key&&frame.kind==='attack',hit:frame.target===f.key&&frame.kind==='attack',ko:f.hp===0,casting:frame.actor===f.key&&frame.kind!=='attack',['effect-'+frame.kind]:frame.target===f.key}">
<span v-if="i===0&&(frame.initiative===side||frame.initiative==='both')" class="initiative-tag"><StatText :value="frame.initiative==='both'?'🚇 Égalité':'🚇 Priorité'"/></span><span class="fighter-icon">{{symbols[f.id]}}</span><strong>{{f.name}}</strong><div class="fighter-stats"><span title="Attaque"><StatText :value="'🥊 '+f.attack"/></span><span title="Points de vie"><StatText :value="'🥖 '+f.hp"/></span><span title="Vitesse" :class="{'speed-priority':i===0&&(frame.initiative===side||frame.initiative==='both')}"><StatText :value="'🚇 '+f.speed"/></span></div><div class="hp-track"><div :style="{width:100*f.hp/f.maxHp+'%'}"></div></div><small v-if="f.disabled">Neutralisé</small><span v-if="frame.target===f.key&&frame.effect" :key="step" class="damage-number" :class="frame.kind"><StatText :value="statIcons(frame.effect)"/></span>
</article>
</TransitionGroup></div></div>
<p class="stat-legend"><StatText value="🚇"/> Le plus rapide frappe en premier. Un K.O. ne riposte pas, sauf attaque simultanée.</p><p class="combat-message" :class="frame.kind" aria-live="polite"><b v-if="frame.effect"><StatText :value="statIcons(frame.effect)"/> · </b><StatText :value="statIcons(frame.message)"/></p><progress :value="step" :max="Math.max(1,result.result.frames.length-1)"></progress>
</section>
<section class="battle-reference"><h3>Capacités des cartes révélées</h3><p>Touche un personnage pour consulter sa fiche et mettre le combat en pause.</p><div v-for="side in (['a','b'] as const)" :key="side"><h4>{{side==='a'?'Toi':'Paris'}}</h4><div class="reference-row"><button v-for="(c,i) in result[side]" :key="i" :data-affinity="characterThemes[c.id]" @click="inspect(c.id)"><strong>{{symbols[c.id]}} {{c.name}}</strong><small><StatText :value="stats(c)"/></small><span v-if="description(c)" class="ability-copy"><strong v-if="trigger(description(c))"><StatText :value="trigger(description(c))"/></strong><span><StatText :value="effectText(description(c))"/></span></span></button></div></div></section>
<template v-if="replayDone"><h2>{{result.result.winner==='a'?'Manche gagnée':result.result.winner==='b'?'Manche perdue':'Égalité'}}</h2><p>Toi : {{result.a.map(c=>c.name).join(' → ') || 'Aucune carte'}}</p><p>Paris : {{result.b.map(c=>c.name).join(' → ') || 'Aucune carte'}}</p><details><summary>Journal du combat</summary><ol><li v-for="(line,i) in result.result.log" :key="i"><StatText :value="statIcons(line)"/></li></ol></details><p v-if="finished&&adventure">{{finished==='a'?'Confrontation remportée ! Récompense si première victoire.':'Tu peux retenter cette confrontation avec le même deck.'}}</p><h2 v-if="finished">{{finished==='a'?'Victoire !':finished==='b'?'Défaite':'Match nul'}}</h2><button class="primary" @click="finished?reset():next()">{{finished?'Retour aux decks':'Manche suivante'}}</button></template></template>
</main>
<div v-if="inspected" class="inspect-overlay" @click.self="inspected=null"><section role="dialog" aria-modal="true" class="inspect-panel" :data-affinity="characterThemes[inspected.id]"><button @click="inspected=null">Fermer</button><h2>{{symbols[inspected.id]}} {{inspected.name}}</h2><small class="family-name">{{familyNames[familyOf(inspected.id)]}}</small><p><StatText :value="stats(inspected)"/></p><template v-if="description(inspected)"><h3>{{inspected.type==='character'?'Capacité':'Effet du terrain'}}</h3><p class="ability-copy"><strong><StatText :value="trigger(description(inspected))"/></strong><span><StatText :value="effectText(description(inspected))"/></span></p></template><p v-if="result">Combat en pause : utilise Reprendre pour continuer.</p></section></div>
</template>