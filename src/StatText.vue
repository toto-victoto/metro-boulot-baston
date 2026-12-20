<script setup lang="ts">
import {computed} from 'vue';
const props=defineProps<{value:string}>();
const types:Record<string,string>={'🥊':'attack','🥖':'health','🚇':'speed'};
const labels:Record<string,string>={attack:'Attaque',health:'Vie',speed:'Vitesse'};
const parts=computed(()=>props.value.split(/(🥊|🥖|🚇)/g));
</script>
<template><span class="stat-text"><template v-for="(part,i) in parts" :key="i"><svg v-if="types[part]" class="stat-icon" viewBox="0 0 48 48" role="img" :aria-label="labels[types[part]!]"><title>{{labels[types[part]!]}}</title><g v-if="types[part]==='attack'"><g fill="#c47b32" stroke="#92531d" stroke-width="1.5" stroke-linejoin="round"><rect x="7" y="9" width="9" height="17" rx="4"/><rect x="16" y="5" width="9" height="21" rx="4"/><rect x="25" y="7" width="9" height="19" rx="4"/><rect x="34" y="12" width="8" height="15" rx="4"/><path d="M8 23 L8 31 Q9 36 16 39 L16 45 H34 V37 Q42 32 42 23 L25 23 L20 30 L16 25 Z"/><path d="M9 29 L19 18 Q24 14 28 19 Q30 22 26 26 L19 33" stroke-linecap="round"/></g></g><g v-if="types[part]==='health'"><path d="M24 42 L7 25 C-7 8 15 -2 24 12 C33 -2 55 8 41 25 Z" fill="#d34c4c"/></g><g v-if="types[part]==='speed'"><path d="M28 2 L7 28 H22 L18 46 L42 19 H27 Z" fill="#397ac4"/></g></svg><template v-else>{{part}}</template></template></span></template>
<style scoped>.stat-icon{display:inline-block;width:1.15em;height:1.15em;vertical-align:-.2em;flex:none}.stat-text{display:inline!important;font:inherit;color:inherit}</style>
