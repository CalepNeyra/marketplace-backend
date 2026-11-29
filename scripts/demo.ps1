param(
  [ValidateSet('Initialize', 'Seed', 'Emails', 'CopyPassword')]
  [string]$Action = 'Seed',
  [ValidateSet('ADMIN', 'CUSTOMER')]
  [string]$Role = 'CUSTOMER'
)

$ErrorActionPreference = 'Stop'
if ($env:OS -ne 'Windows_NT') {
  throw 'Usa Windows para guardar las credenciales con DPAPI.'
}

$root = Split-Path -Parent $PSScriptRoot
$store = Join-Path $root '.env.demo.clixml'
if (-not (Test-Path -LiteralPath $store)) {
  $accounts = @{}
  foreach ($account in @{ ADMIN = 'admin@voltandino.test'; CUSTOMER = 'cliente@voltandino.test' }.GetEnumerator()) {
    $random = New-Object byte[] 30
    $generator = [Security.Cryptography.RandomNumberGenerator]::Create()
    try { $generator.GetBytes($random) } finally { $generator.Dispose() }
    $secure = ConvertTo-SecureString ([Convert]::ToBase64String($random)) -AsPlainText -Force
    $accounts[$account.Key] = [pscredential]::new($account.Value, $secure)
  }
  $accounts | Export-Clixml -LiteralPath $store
}

$accounts = Import-Clixml -LiteralPath $store
switch ($Action) {
  Initialize { Write-Output 'Credenciales de demostración guardadas mediante DPAPI.' }
  Emails { foreach ($key in 'ADMIN', 'CUSTOMER') { Write-Output "$key $($accounts[$key].UserName)" } }
  CopyPassword { Set-Clipboard -Value $accounts[$Role].GetNetworkCredential().Password }
  Seed {
    $keys = @{}
    foreach ($key in 'ADMIN', 'CUSTOMER') {
      $keys["SEED_${key}_EMAIL"] = $accounts[$key].UserName
      $keys["SEED_${key}_PASSWORD"] = $accounts[$key].GetNetworkCredential().Password
    }
    $previous = @{}
    Push-Location $root
    try {
      foreach ($key in $keys.Keys) {
        $previous[$key] = [Environment]::GetEnvironmentVariable($key, 'Process')
        [Environment]::SetEnvironmentVariable($key, $keys[$key], 'Process')
      }
      node scripts/seed.js
      if ($LASTEXITCODE -ne 0) { throw 'El seed terminó con errores.' }
    } finally {
      foreach ($key in $previous.Keys) {
        [Environment]::SetEnvironmentVariable($key, $previous[$key], 'Process')
      }
      Pop-Location
    }
  }
}
