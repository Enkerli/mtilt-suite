// SPDX-License-Identifier: CC0-1.0
// The build inlines the worklet so the package needs no loader or secondary URL.
const code=__WORKLET__
const running=new WeakMap()
export async function createClair(context, options={}) {
  if(!context.audioWorklet) throw Error('AudioWorklet needs a browser with secure audio access. Try localhost or HTTPS.')
  if(!running.has(context)) {
    const url=URL.createObjectURL(new Blob([code],{type:'text/javascript'}))
    running.set(context,context.audioWorklet.addModule(url).catch(()=>context.audioWorklet.addModule("data:text/javascript;charset=utf-8,"+encodeURIComponent(code))).finally(()=>URL.revokeObjectURL(url)))
  }
  await running.get(context)
  const node=new AudioWorkletNode(context,'clair-ep',{numberOfInputs:0, numberOfOutputs:1,outputChannelCount:[2],
    processorOptions:{voices:options.voices||32}})
  const set=m=>node.port.postMessage(m)
  set(options)
  return {node,set,midi:data=>set({midi:data}),schedule:(events,at=context.currentTime)=>set({events,at}),
    stop:()=>set({stop:true}),dispose(){set({stop:true,dispose:true});node.disconnect();node.port.close()}}
}
