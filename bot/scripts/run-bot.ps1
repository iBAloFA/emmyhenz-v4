# Keeps the bot alive in plain Node mode: if the process ever exits,
# it is restarted 5 seconds later.
Set-Location (Split-Path -Parent $PSScriptRoot)
while ($true) {
  node src/index.js
  Start-Sleep -Seconds 5
}
