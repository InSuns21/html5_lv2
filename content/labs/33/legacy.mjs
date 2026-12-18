// Historical specification reading model. This does not implement ApplicationCache.
export const statusNames=Object.freeze(['UNCACHED','IDLE','CHECKING','DOWNLOADING','UPDATEREADY','OBSOLETE']);
const cases=Object.freeze({
 initial:{events:['checking','downloading','progress','cached'],status:1},
 unchanged:{events:['checking','noupdate'],status:1},
 update:{events:['checking','downloading','progress','updateready'],status:4},
 resourceError:{events:['checking','downloading','error'],status:1},
 obsolete:{events:['checking','obsolete'],status:5},
 initialError:{events:['checking','error'],status:0}
});
export function readScenario(name){
 if(!Object.hasOwn(cases,name))throw new RangeError('Unknown scenario');
 const {events,status}=cases[name];return {events:[...events],status,name:statusNames[status]};
}
export function readSwap(associated,obsolete,newerComplete){
 if(!associated)return 'InvalidStateError';
 if(obsolete)return 'detach';
 if(!newerComplete)return 'InvalidStateError';
 return 'switch';
}
export function readUpdate(associated,obsolete){return associated&&!obsolete?'start-background-update':'InvalidStateError';}
