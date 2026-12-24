const fs=require('fs'),tw=require('tailwindcss');
(async()=>{const input=fs.readFileSync('input.css','utf8').replace('@import "tailwindcss";',()=>fs.readFileSync(require.resolve('tailwindcss/index.css'),'utf8'))
const c=await tw.compile(input)
const words = ['index.html', 'app.js'].flatMap(file =>
  Array.from(fs.readFileSync(file, 'utf8').matchAll(/\bclass="([^"]*)"/g),
    match => match[1].split(/\s+/)).flat()
)
fs.writeFileSync('style.css',c.build([...new Set(words)]))
})()
