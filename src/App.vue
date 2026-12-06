<script setup lang="ts">
import {ref,computed} from 'vue';
import {catalog,presets,terrains} from './game/catalog';
import {validateDeck,matchResult,type Visibility} from './game/deck';
import {fromIds,startMatch,hands,ai,play,type Match,type GameCard} from './game/match';
const ids=ref<string[]>([...presets[0]!.ids]);
const visibility=ref<Visibility>('open-hand');
const match=ref<Match|null>(null);
const hand=ref<ReturnType<typeof hands>|null>(null);
const picked=ref<number[]>([]);
const result=ref<ReturnType<typeof play>|null>(null);
const deck=computed(()=>fromIds(ids.value));
const valid=computed(()=>validateDeck(deck.value));
const finished=computed(()=>match.value?matchResult(match.value.score):null);
const terrain=computed(()=>terrains.find(t=>t.id===match.value?.terrain));
function add(id:string){if(ids.value.length>=6)return;const count=ids.value.filter(x=>x===id).length;if(count>=2||count===1&&new Set(ids.value).size!==ids.value.length)return;ids.value.push(id);}
function next(){if(!match.value)return;hand.value=hands(match.value);picked.value=[];result.value=null;}
function start(){if(!valid.value)return;match.value=startMatch(ids.value);next();}
function toggle(i:number){const at=picked.value.indexOf(i);if(at>=0)picked.value.splice(at,1);else if(picked.value.length<3)picked.value.push(i);}
function fight(){if(!match.value||!hand.value||result.value)return;const enemy=ai(hand.value.enemy,visibility.value==='open-hand'?hand.value.player:null,match.value.terrain);result.value=play(match.value,hand.value,picked.value,enemy);match.value=result.value.match;}
function description(c:GameCard){return c.type==='character'?c.ability:c.effect;}
function stats(c:GameCard){return c.type==='character'?'ATQ '+c.attack+' · PV '+c.hp+' · VIT '+c.speed:'TERRAIN';}
function reset(){match.value=null;hand.value=null;result.value=null;}
</script>
<template>
<header><small>LE JEU DE CARTES PARISIEN</small><h1>Métro, Boulot, Baston</h1></header>
<main v-if="!match">
<h2>Compose ton équipe</h2><label>Deck préconstruit <select @change="ids=[...presets[Number(($event.target as HTMLSelectElement).value)]!.ids]"><option v-for="(p,i) in presets" :key="p.name" :value="i">{{p.name}}</option></select></label>
<p>{{ids.length}} / 6 cartes · une paire maximum</p>
<div class="cards"><button v-for="(c,i) in deck" :key="i" class="card" @click="ids.splice(i,1)"><strong>{{c.name}}</strong><small>{{stats(c)}}</small><span>Retirer</span></button></div>
<h3>Catalogue</h3><div class="cards"><button v-for="c in catalog" :key="c.id" class="card" :class="c.type" @click="add(c.id)"><strong>{{c.name}}</strong><small>{{stats(c)}}</small><span>{{description(c)}}</span></button></div>
<label>Visibilité <select v-model="visibility"><option value="open-hand">Main ouverte</option><option value="open-deck">Deck ouvert</option><option value="closed">Main fermée</option></select></label>
<button class="primary" :disabled="!valid" @click="start">Jouer</button>
</main>
<main v-else>
<div class="score"><button @click="reset">Quitter</button><strong>Toi {{match.score[0]}} — {{match.score[1]}} Paris</strong></div>
<section class="terrain"><small>TERRAIN ACTIF</small><h2>{{terrain?.name}}</h2><p>{{terrain?.effect}}</p></section>
<template v-if="hand && !result">
<h3>Adversaire</h3><div v-if="visibility!=='closed'" class="cards"><article v-for="(c,i) in (visibility==='open-hand'?hand.enemy:match.enemy)" :key="i" class="card"><strong>{{c.name}}</strong><small>{{stats(c)}}</small><span>{{description(c)}}</span></article></div><p v-else>Cartes cachées</p>
<h3>Ta main</h3><p>Sélectionne jusqu'à trois cartes dans l'ordre souhaité.</p>
<div class="cards"><button v-for="(c,i) in hand.player" :key="i" class="card" :class="[c.type,{selected:picked.includes(i)}]" @click="toggle(i)"><strong>{{c.name}}</strong><small>{{stats(c)}}</small><span>{{description(c)}}</span><b v-if="picked.includes(i)">Position {{picked.indexOf(i)+1}}</b></button></div>
<p>{{picked.map(i=>hand!.player[i]!.name).join(' → ') || 'Aucune carte sélectionnée'}}</p><button class="primary" @click="fight">Révéler et combattre</button>
</template>
<template v-if="result"><h2>{{result.result.winner==='a'?'Manche gagnée':result.result.winner==='b'?'Manche perdue':'Égalité'}}</h2><p>Toi : {{result.a.map(c=>c.name).join(' → ') || 'Aucune carte'}}</p><p>Paris : {{result.b.map(c=>c.name).join(' → ') || 'Aucune carte'}}</p><details open><summary>Journal du combat</summary><ol><li v-for="(line,i) in result.result.log" :key="i">{{line}}</li></ol></details><h2 v-if="finished">{{finished==='a'?'Victoire !':finished==='b'?'Défaite':'Match nul'}}</h2><button class="primary" @click="finished?reset():next()">{{finished?'Retour aux decks':'Manche suivante'}}</button></template>
</main>
</template>