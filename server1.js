var http = require('http');
var fs = require('fs');
var path = require('path');
var url = require('url');

const PORT = 8080;

// Mock database for submissions
const submissions = {};

http.createServer(function (request, response) {
    const parsedUrl = url.parse(request.url, true);
    let filePath = '.' + parsedUrl.pathname;
    if (filePath == './') {
        filePath = './index.html';
    }

    // Handle Mock API - POST Submission
    if (request.method === 'POST' && parsedUrl.pathname === '/submissions') {
        let body = '';
        request.on('data', chunk => { body += chunk.toString(); });
        request.on('end', () => {
            const token = Math.random().toString(36).substring(7);
            // In a real mock we'd parse the body, but here we just simulate
            submissions[token] = {
                status: 'Processing',
                stdout: "Mock Output: Hello from your local server!\n(Note: This is a simulated execution for testing UI)"
            };
            response.writeHead(201, { 'Content-Type': 'application/json' });
            response.end(JSON.stringify({ token: token }));
        });
        return;
    }

    // Handle Mock API - GET Result
    if (request.method === 'GET' && parsedUrl.pathname.startsWith('/submissions/')) {
        const token = parsedUrl.pathname.split('/')[2];
        const result = submissions[token] || { stdout: "Error: Submission not found" };
        response.writeHead(200, { 'Content-Type': 'application/json' });
        response.end(JSON.stringify(result));
        return;
    }

    const extname = String(path.extname(filePath)).toLowerCase();
    const mimeTypes = {
        '.html': 'text/html',
        '.js': 'text/javascript',
        '.css': 'text/css',
        '.json': 'application/json',
        '.png': 'image/png',
        '.jpg': 'image/jpg',
        '.gif': 'image/gif',
        '.svg': 'image/svg+xml',
    };

    const contentType = mimeTypes[extname] || 'application/octet-stream';

    fs.readFile(filePath, function (error, content) {
        if (error) {
            if (error.code == 'ENOENT') {
                response.writeHead(404);
                response.end('File not found');
            } else {
                response.writeHead(500);
                response.end('Error: ' + error.code);
            }
        } else {
            response.writeHead(200, { 'Content-Type': contentType });
            response.end(content, 'utf-8');
        }
    });

}).listen(PORT);

console.log(`Server running at http://localhost:${PORT}/`);


