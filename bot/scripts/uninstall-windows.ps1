# Removes the auto-start scheduled task created by install-windows.ps1.
param([string]$TaskName = 'EmmyHenzBot')

Unregister-ScheduledTask -TaskName $TaskName -Confirm:$false
Write-Host ("Removed scheduled task '" + $TaskName + "'.")
Write-Host 'Note: power/sleep settings were left as-is - restore them in Settings > System > Power & battery if you want.'
