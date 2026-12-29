# Installs the bot for 24/7 operation on this Windows PC:
#   - stops the PC from sleeping/hibernating while plugged in
#   - registers a scheduled task that starts the bot at every logon
# Usage (from PowerShell in the bot folder):
#   .\scripts\install-windows.ps1              # Docker mode (recommended)
#   .\scripts\install-windows.ps1 -Mode node   # plain Node mode
#   .\scripts\install-windows.ps1 -SkipSleepSettings
param(
  [ValidateSet('docker', 'node')]
  [string]$Mode = 'docker',
  [switch]$SkipSleepSettings
)

$ErrorActionPreference = 'Stop'
$botDir = Split-Path -Parent $PSScriptRoot
$taskName = 'EmmyHenzBot'

if (-not (Test-Path (Join-Path $botDir '.env'))) {
  Write-Host 'Missing .env - copy .env.example to .env and fill in OWNER_NUMBERS first.' -ForegroundColor Red
  exit 1
}
$envText = Get-Content (Join-Path $botDir '.env') -Raw
if ($envText -match 'OWNER_NUMBERS=REPLACE') {
  Write-Host 'WARNING: OWNER_NUMBERS in .env is still the placeholder - edit it before pairing.' -ForegroundColor Yellow
}

if (-not $SkipSleepSettings) {
  powercfg /change standby-timeout-ac 0 | Out-Null
  powercfg /change hibernate-timeout-ac 0 | Out-Null
  Write-Host 'Power settings updated: the PC will not sleep or hibernate while plugged in.'
}

$scriptPath = if ($Mode -eq 'docker') {
  Join-Path $botDir 'scripts\start-docker.ps1'
} else {
  Join-Path $botDir 'scripts\run-bot.ps1'
}

$action = New-ScheduledTaskAction -Execute 'powershell.exe' -Argument ('-NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File "' + $scriptPath + '"')
$trigger = New-ScheduledTaskTrigger -AtLogOn
$settings = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -StartWhenAvailable -RestartCount 5 -RestartInterval (New-TimeSpan -Minutes 1) -ExecutionTimeLimit ([TimeSpan]::Zero)
Register-ScheduledTask -TaskName $taskName -Action $action -Trigger $trigger -Settings $settings -Force | Out-Null

Write-Host ("Installed scheduled task '" + $taskName + "' (" + $Mode + " mode).")
Write-Host 'The bot now starts automatically at every Windows logon.'
Write-Host 'Start it right now without logging out with:'
Write-Host ('  Start-ScheduledTask -TaskName ' + $taskName)
