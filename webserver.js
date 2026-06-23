const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

const port = 3000;
const mimeTypes = {
  '.html': 'text/html',
  '.js': 'application/javascript',
  '.css': 'text/css',
  '.mp4': 'video/mp4',
  '.png': 'image/png',
  '.jpg': 'image/jpeg'
};

const server = http.createServer((req, res) => {
  const parsedUrl = url.parse(req.url);
  let pathname = path.join(__dirname, parsedUrl.pathname);

  // 处理根路径
  if (parsedUrl.pathname === '/') {
    pathname = path.join(__dirname, 'article.html');
  }

  // 阻止目录遍历攻击
  if (!pathname.startsWith(__dirname)) {
    res.writeHead(403);
    return res.end('Forbidden');
  }

  // 自动补全文件扩展名
  if (!path.extname(pathname)) {
    const extensions = ['', '.html', '.js', '.css'];
    for (const ext of extensions) {
      const testPath = pathname + ext;
      if (fs.existsSync(testPath)) {
        pathname = testPath;
        break;
      }
    }
  }

  fs.readFile(pathname, (err, data) => {
    if (err) {
      if (err.code === 'ENOENT') {
        res.writeHead(404);
        res.end('File Not Found');
      } else {
        res.writeHead(500);
        res.end('Server Error');
      }
    } else {
      const ext = path.extname(pathname);
      const contentType = mimeTypes[ext] || 'application/octet-stream';
      
      // 特殊处理视频流
      if (ext === '.mp4') {
        res.writeHead(200, {
          'Content-Type': 'video/mp4',
          'Content-Length': data.length
        });
      } else {
        res.writeHead(200, { 'Content-Type': contentType });
      }
      
      res.end(data);
    }
  });
});

server.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
  console.log('支持以下文件类型:');
  console.log('├── HTML (.html)\n├── JavaScript (.js)\n├── CSS (.css)\n└── MP4 (.mp4)');
});