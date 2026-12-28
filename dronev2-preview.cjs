const http = require('node:http')
const fs = require('node:fs')
const path = require('node:path')
const port = Number(process.env.PORT || 5174)
const type = {html:'text/html; charset=utf-8',css:'text/css',js:'text/javascript',webp:'image/webp',svg:'image/svg+xml'}
http.createServer((req,res)=>{
  const name = req.url.split('?')[0].slice(1) || 'index-v2.html'
  if(!/^(index-v2\.html|dronev2\.(css|js)|assets[/]logo[.]svg|(?:assets|certi)\/[\w-]+\.webp)$/.test(name)) return res.writeHead(404).end()
  fs.readFile(path.join(__dirname,name),(err,b)=>{
    if(err)return res.writeHead(404).end()
    res.writeHead(200,{'Content-Type':type[name.split('.').pop()],'Cache-Control':'no-store'}).end(b)
  })
}).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port+'/index-v2.html'))
