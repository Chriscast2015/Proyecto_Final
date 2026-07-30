import childProcess from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, URL } from 'node:url';
import reactPlugin from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig(({ command }) => {
    const useHttps = process.env.DEV_HTTPS !== 'false';
    let https = false;

    // Los certificados solo se necesitan al ejecutar el servidor local.
    // En `vite build` (incluido Render) no se invoca dotnet ni se crean archivos.
    if (command === 'serve' && useHttps) {
        const baseFolder = process.env.APPDATA
            ? `${process.env.APPDATA}/ASP.NET/https`
            : `${process.env.HOME}/.aspnet/https`;
        const certificateName = 'edusupport.client';
        const certFilePath = path.join(baseFolder, `${certificateName}.pem`);
        const keyFilePath = path.join(baseFolder, `${certificateName}.key`);

        if (!fs.existsSync(baseFolder)) {
            fs.mkdirSync(baseFolder, { recursive: true });
        }

        if (!fs.existsSync(certFilePath) || !fs.existsSync(keyFilePath)) {
            const result = childProcess.spawnSync(
                'dotnet',
                [
                    'dev-certs',
                    'https',
                    '--export-path',
                    certFilePath,
                    '--format',
                    'Pem',
                    '--no-password'
                ],
                { stdio: 'inherit' }
            );

            if (result.status !== 0) {
                throw new Error('No se pudo crear el certificado HTTPS de desarrollo.');
            }
        }

        https = {
            key: fs.readFileSync(keyFilePath),
            cert: fs.readFileSync(certFilePath)
        };
    }

    const apiTarget = process.env.ASPNETCORE_HTTPS_PORT
        ? `https://localhost:${process.env.ASPNETCORE_HTTPS_PORT}`
        : process.env.ASPNETCORE_URLS
            ? process.env.ASPNETCORE_URLS.split(';')[0]
            : 'https://localhost:7254';

    return {
        plugins: [reactPlugin()],
        resolve: {
            alias: {
                '@': fileURLToPath(new URL('./src', import.meta.url))
            }
        },
        server: {
            https,
            port: 55757,
            proxy: {
                '^/weatherforecast': {
                    target: apiTarget,
                    changeOrigin: true,
                    secure: false
                },
                '^/api': {
                    target: apiTarget,
                    changeOrigin: true,
                    secure: false
                }
            }
        }
    };
});
