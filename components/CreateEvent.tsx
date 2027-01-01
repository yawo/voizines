import React,{useEffect,useState} from 'react';
import {Alert,StyleSheet,TextInput,View} from 'react-native';
import {Body,Card,H2,PrimaryButton,SecondaryButton} from './ui';
import {createEvent,listEvents,LocalEvent} from '../lib/events';
import {colors,fonts,radius} from '../constants/theme';
export default function CreateEvent({kind}:{kind:'rituel'|'atelier'}){
 const [open,setOpen]=useState(false);const [title,setTitle]=useState('');const [when,setWhen]=useState('');const [place,setPlace]=useState('');const [note,setNote]=useState('');const [items,setItems]=useState<LocalEvent[]>([]);
 const load=()=>listEvents(kind).then(setItems);useEffect(()=>{load();},[]);
 const label=kind==='rituel'?'Créer un rituel':'Créer un atelier';
 return <View style={{gap:12}}>
  {items.map(e=><Card key={e.id}><H2>{e.title}</H2><Body>{e.when} · {e.place}</Body>{!!e.note&&<Body muted>{e.note}</Body>}<Body muted>Créé par toi, visible sur ce téléphone pour le test.</Body></Card>)}
  {!open?<PrimaryButton label={label} onPress={()=>setOpen(true)}/>:<Card><H2>{label}</H2>
   <TextInput style={styles.input} placeholder={kind==='rituel'?'Titre, ex. Balade poussette':'Titre, ex. Pilates poussette'} placeholderTextColor={colors.muted} value={title} onChangeText={setTitle}/>
   <TextInput style={styles.input} placeholder="Quand, ex. Jeudi 10h" placeholderTextColor={colors.muted} value={when} onChangeText={setWhen}/>
   <TextInput style={styles.input} placeholder="Lieu de rendez-vous (jamais ton adresse)" placeholderTextColor={colors.muted} value={place} onChangeText={setPlace}/>
   <TextInput style={styles.input} placeholder="Petit mot pour ton cercle" placeholderTextColor={colors.muted} value={note} onChangeText={setNote}/>
   <PrimaryButton label="Publier pour mon cercle" onPress={async()=>{if(!title.trim()||!when.trim()||!place.trim()){Alert.alert('Il manque un détail','Titre, quand et lieu sont nécessaires.');return;}await createEvent({kind,title:title.trim(),when:when.trim(),place:place.trim(),note:note.trim()});setTitle('');setWhen('');setPlace('');setNote('');setOpen(false);load();Alert.alert('C’est créé','Ton cercle le verra ici.');}}/>
   <SecondaryButton label="Annuler" onPress={()=>setOpen(false)}/>
  </Card>}
 </View>;
}
const styles=StyleSheet.create({input:{minHeight:52,borderWidth:1,borderColor:colors.line,borderRadius:radius.small,paddingHorizontal:16,backgroundColor:colors.cream,color:colors.ink,fontFamily:fonts.sans,fontSize:16}});
