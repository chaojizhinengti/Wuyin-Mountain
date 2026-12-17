'use strict'
// Measure rendered frames only, using the display clock. Keep a transient
// compile, a window switch or a screenshot out of the sustained-load decision.
function FordCadence(){
  const ratios=[1,.928,.854,.78,.706]
  let level=0,clock=0,samples=0,total=0,over=0,cost=0
  let heavy=0,light=0,cool=0,lastRise=-1e6,lock=0,nearGate=0,now=0
  const clear=()=>{clock=samples=total=over=cost=0}
  function reset(clearLevel=false){
     heavy=light=0;cool=1.32;nearGate=0;clear()
     if(clearLevel){level=0;lastRise=-1e6;lock=0}
  }
  function sample(diff,cpu,enabled,base,cut=false){
     if(!enabled||diff>170||!(diff>0)||!Number.isFinite(cpu)){
        if(clock>0)reset()
        return
     }
     const dt=.001*diff
     now+=dt
     if(cool>0){cool-=dt;return}
     const span=Math.min(diff,55)
     clock+=dt;samples++;total+=span;cost+=Math.min(cpu,52)
     if(span>=22.2)over++
     if(clock<1.29||samples<14)return
     const mean=total/samples,slow=over/samples,average=cost/samples
     const stressed=mean>18.55||slow>.122
     const smooth=mean<17.06&&slow<.02&&average<13.68
     heavy=stressed?heavy+1:0
     light=smooth?light+1:0
     // Windows that cross into a short cinematic do not cause resizes on a cut.
     nearGate=cut?Math.min(2,nearGate+1):0
     clear()
     if(cut&&nearGate<2)return
     const bottom=base>=1460?4:base>=1060?3:base>=900?2:base>744?1:0
     const fast=mean>24.8
     if(level<bottom&&heavy>=(fast?1:2)){
        level+=fast&&mean>35&&level+1<bottom?2:1
        if(now-lastRise<9)lock=now+42
     }else if(level>0&&!cut&&light>=7&&now>lock){
        level--;lastRise=now
     }else return
     reset()
     cool=1.85
     return ratios[level]
  }
  return {reset,sample,get factor(){return ratios[level]},get level(){return level}}
}
if(typeof module==='object'&&module.exports)module.exports=FordCadence
