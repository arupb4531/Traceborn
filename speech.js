self.onmessage=async({data:{audio,language}})=>{
 try{
  const {pipeline,env}=await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.2/dist/transformers.min.js')
  env.allowLocalModels=false
  env.backends.onnx.wasm.numThreads=1
  const transcribe=await pipeline('automatic-speech-recognition','onnx-community/whisper-tiny',{device:'wasm',dtype:'q8'})
  self.postMessage({ready:true})
  const result=await transcribe(audio,{language,task:'transcribe',max_new_tokens:100})
  self.postMessage({text:result.text.trim()})
 }catch(err){self.postMessage({error:true})}
}
