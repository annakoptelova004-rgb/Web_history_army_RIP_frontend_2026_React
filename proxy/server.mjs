import express from 'express'
import https from 'node:https'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createProxyMiddleware } from 'http-proxy-middleware'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const rootDir = path.resolve(__dirname, '..')

const app = express()

const PORT = 8443
const HOST = '0.0.0.0'

// HTTPS-сертификаты
const options = {
    key: fs.readFileSync(
        path.join(rootDir, 'certs', 'server-key.pem')
    ),
    cert: fs.readFileSync(
        path.join(rootDir, 'certs', 'server.pem')
    ),
}

// Перенаправление запросов к Go backend
app.use(
    createProxyMiddleware({
        pathFilter: '/api',
        target: 'http://127.0.0.1:8081',
        changeOrigin: true,
        xfwd: true,
    })
)

// Перенаправление запросов к MinIO
app.use(
    createProxyMiddleware({
        pathFilter: '/media',
        target: 'http://127.0.0.1:9000',
        changeOrigin: true,
    })
)

// Раздача собранного React-приложения
app.use(express.static(path.join(rootDir, 'dist')))

// Поддержка маршрутизации React SPA
app.use((req, res) => {
    res.sendFile(path.join(rootDir, 'dist', 'index.html'))
})

// Запуск HTTPS-сервера
https.createServer(options, app).listen(PORT, HOST, () => {
    console.log('Army March HTTPS Reverse Proxy started')
    console.log(`Local: https://localhost:${PORT}`)
    console.log(`Network: https://192.168.1.14:${PORT}`)
})