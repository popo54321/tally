// The Android Back button: closes the open dialog first.
import { $ } from './dom';
import { abClose } from './about';
import { cdClose } from './cardio';
import { dpClose } from './datepicker';
import { kpClose } from './picker';
import { shClose } from './movements';
import { sxClose } from './mobility';
import { cpClose } from './copyday';
import { tourOpen, endTour } from './tour';
import { clClose } from './changelog';
import { oddClose } from './oddday';

export function tallyBack(){
  if(tourOpen()){ endTour(); return true; }
  const open=[['abWrap',abClose],['kpWrap',kpClose],['shWrap',shClose],['sxWrap',sxClose],['cdWrapSheet',cdClose],['dpWrap',dpClose],['cpWrap',cpClose],['clWrap',clClose],['oddWrap',oddClose]]
    .find(([id])=>{ const el=$(id); return el && el.classList.contains('show'); });
  if(!open) return false;
  open[1](); return true;
}
// The Android app calls this when Back is pressed (see android/.../BackResult.java).
window.tallyBack = tallyBack;
