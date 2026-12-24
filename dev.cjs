const http = require('node:http')
const fs = require('node:fs')
const { execFileSync } = require('node:child_process')
const port = Number(process.env.PORT || 5173)
const types = {html:'text/html; charset=utf-8',css:'text/css',js:'text/javascript',webp:'image/webp'}
function build() {
  execFileSync(process.execPath,['build.cjs'],{stdio:'inherit'})
  console.log('Compiled style.css')
}
build()
http.createServer((req,res)=>{
  let file = req.url.split('?')[0].slice(1) || 'index.html'
  if (!/^(index\.html|style\.css|app\.js|motors\.js|(?:assets|certi)\/[\w-]+\.webp)$/.test(file))
    return res.writeHead(404).end()
  fs.readFile(file,(err,data)=>{
    if(err) return res.writeHead(404).end()
    res.writeHead(200,{'Content-Type':types[file.split('.').pop()],'Cache-Control':'no-store'})
    res.end(data)
  })
}).listen(port,'127.0.0.1',()=>{
  console.log('Local: http://127.0.0.1:'+port)
  let timer
  for(const file of ['index.html','input.css','app.js']){
    fs.watchFile(file,{interval:400},()=>{
      clearTimeout(timer)
      timer=setTimeout(()=>{try{build()}catch{console.error('Build failed. Waiting for changes.')}},100)
    })
  }
})
