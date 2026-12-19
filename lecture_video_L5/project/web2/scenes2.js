import {A} from './scenesA.js';import {B} from './scenesB.js';import {D} from './scenesC.js';
export const TABS=['Definition','Niches','Potency','Sources','Isolation','Reprogramming','History','Review'];
export const PRELOAD=['img/fig_ssea4.png','img/fig_sox2.png','img/fig_oct4.png','img/fig_sox17.png','img/fig_sox9.png','img/fig_tubb3.png','img/fig_teratoma_kidney.png','img/fig_teratoma_tissues.png'];
const all=[...A,...B,...D];
const ids=['s01','s02','s03','s04','s05','s06','s07','s08','s09','s10','s11','s12','s13','s14','s15','s16','s17','s18','s19'];
export const SCENES=ids.map(id=>all.find(s=>s.id===id));
