import {defineConfig} from 'vite';import {copyFileSync,mkdirSync} from 'node:fs'
export default defineConfig({plugins:[{name:'vision-runtime',apply:'build',closeBundle(){
mkdirSync('dist/wasm',{recursive:true});for(const file of ['vision_wasm_internal.js','vision_wasm_internal.wasm'])copyFileSync('node_modules/@mediapipe/tasks-vision/wasm/'+file,'dist/wasm/'+file)
}}]})
