const fs=require('node:fs')
const tw=require('tailwindcss')
;(async()=>{
const css=fs.readFileSync('dronev2.input.css','utf8').replace('@import "tailwindcss";',()=>fs.readFileSync(require.resolve('tailwindcss/index.css'),'utf8'))
const c=await tw.compile(css)
const words=['index-v2.html','dronev2.js'].flatMap(f=>Array.from(fs.readFileSync(f,'utf8').matchAll(/class="([^"]*)"/g),m=>m[1].split(/\s+/)).flat())
fs.writeFileSync('dronev2.css',c.build([...new Set(words)]))
})()
