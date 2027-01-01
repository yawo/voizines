import AsyncStorage from '@react-native-async-storage/async-storage';
export type LocalEvent={id:string;kind:'rituel'|'atelier';title:string;when:string;place:string;note:string;createdAt:string};
const KEY='voizines-events-v1';
export async function listEvents(kind:LocalEvent['kind']):Promise<LocalEvent[]>{try{const raw=await AsyncStorage.getItem(KEY);const all:LocalEvent[]=raw?JSON.parse(raw):[];return all.filter(e=>e.kind===kind).reverse();}catch{return[];}}
export async function createEvent(e:Omit<LocalEvent,'id'|'createdAt'>):Promise<LocalEvent>{const ev={...e,id:Date.now().toString(),createdAt:new Date().toISOString()};const raw=await AsyncStorage.getItem(KEY);const all=raw?JSON.parse(raw):[];all.push(ev);await AsyncStorage.setItem(KEY,JSON.stringify(all));return ev;}
