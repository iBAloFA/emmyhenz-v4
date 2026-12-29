# Starts the bot stack in Docker after a short delay, giving Docker Desktop
# time to come up when this runs at Windows logon.
Start-Sleep -Seconds 45
Set-Location (Split-Path -Parent $PSScriptRoot)
docker compose up -d
