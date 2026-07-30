$ErrorActionPreference = 'Stop'

Write-Host "Iniciando backend..."
Start-Process -NoNewWindow -FilePath "powershell.exe" -ArgumentList "-NoExit", "-Command", "cd '$(Resolve-Path '.\EduSupport.Server' | Select-Object -ExpandProperty Path)'; dotnet run --launch-profile https"

Write-Host "Iniciando frontend..."
Start-Process -NoNewWindow -FilePath "powershell.exe" -ArgumentList "-NoExit", "-Command", "cd '$(Resolve-Path '.\edusupport.client' | Select-Object -ExpandProperty Path)'; npm.cmd run dev"
