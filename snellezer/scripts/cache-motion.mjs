// De Expo-export geeft illustraties een inhoudshash. Neem de actuele bestanden mee
// bij de eerste installatie, ook als de lezer nog geen week heeft voltooid.
import {readFileSync,readdirSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';

const dist=resolve('dist');
const urls=['brand','motion'].flatMap(folder=>{
  const dir='assets/assets/'+folder;
  return readdirSync(resolve(dist,dir)).filter(name=>/\.(jpg|png)$/.test(name))
    .map(name=>'/'+dir+'/'+name);
});
const worker=resolve(dist,'service-worker.js');
const before=readFileSync(worker,'utf8');
const marker='    await self.skipWaiting();';
if(!before.includes(marker)||!urls.some(u=>u.includes('/motion/')))throw Error('Illustraties ontbreken in de offline build');
writeFileSync(worker,before.replace(marker,'    await cache.addAll('+JSON.stringify(urls)+');\n'+marker));
