param()

# Manual Cloudflare OAuth flow for wrangler (PKCE), written to the wrangler
# config that `wrangler deploy` reads from XDG_CONFIG_HOME.
$ErrorActionPreference = "Stop"
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12

$cfgPath = Join-Path $PSScriptRoot "..\.wrangler-home\.wrangler\config\default.toml"
$clientId = "54d11594-84e4-41aa-b438-e81b8fa78ee7"
$redirectUri = "http://localhost:8976/oauth/callback"
$proxy = "http://127.0.0.1:7897"
# Scope set must match wrangler's DefaultScopes exactly (dot notation for the
# k2 family — "k2:read" is invalid and makes Cloudflare return invalid_scope).
$scopes = "user:read offline_access k2.read k2.write account:read workers:write workers_kv:write workers_routes:write workers_scripts:write workers_tail:read d1:write pages:write zone:read ssl_certs:write ai:write ai-search:write ai-search:run agent-memory:write queues:write pipelines:write secrets_store:write artifacts:write flagship:write containers:write cloudchamber:write connectivity:admin email_routing:write email_sending:write browser:write challenge-widgets.write"

function RandomB64([int]$bytes) {
  $buf = New-Object byte[] $bytes
  $rng = New-Object System.Security.Cryptography.RNGCryptoServiceProvider
  $rng.GetBytes($buf)
  [Convert]::ToBase64String($buf).TrimEnd("=").Replace("+", "-").Replace("/", "_")
}

$verifier = RandomB64 48
$sha = [System.Security.Cryptography.SHA256]::Create()
$challenge = [Convert]::ToBase64String($sha.ComputeHash([Text.Encoding]::ASCII.GetBytes($verifier))).TrimEnd("=").Replace("+", "-").Replace("/", "_")
# Cloudflare's OAuth server drops state values that begin with a hyphen
# ("invalid_state: missing or too weak"), so the state must be alphanumeric.
$stateChars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789".ToCharArray()
$rng2 = New-Object System.Security.Cryptography.RNGCryptoServiceProvider
$sb = New-Object System.Text.StringBuilder
for ($i = 0; $i -lt 24; $i++) {
  $idx = New-Object byte[] 4
  $rng2.GetBytes($idx)
  [void]$sb.Append($stateChars[[BitConverter]::ToUInt32($idx, 0) % $stateChars.Length])
}
$state = $sb.ToString()

$authUrl = "https://dash.cloudflare.com/oauth2/auth?response_type=code&client_id=$clientId&redirect_uri=$([uri]::EscapeDataString($redirectUri))&scope=$([uri]::EscapeDataString($scopes))&state=$state&code_challenge=$challenge&code_challenge_method=S256"
Write-Output "AUTH_URL: $authUrl"

$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:8976/oauth/callback/")
$listener.Start()
Write-Output "LISTENER_READY"

# Wait up to 12 minutes for the user to approve in the browser.
$deadline = (Get-Date).AddMinutes(12)
$code = $null
while ((Get-Date) -lt $deadline -and -not $code) {
  $ctx = $listener.GetContext()
  $path = $ctx.Request.Url.AbsolutePath
  $q = $ctx.Request.QueryString
  if ($path -eq "/oauth/callback") {
    $code = $q["code"]
    $cbErr = $q["error"]
    Write-Output "CALLBACK_DIAG: code=$code error=$cbErr state=$($q['state'])"
    if ($code) {
      $html = "<html><body style='font-family:sans-serif;text-align:center;padding-top:4rem'><h2>Cloudflare authorization received.</h2><p>Token exchange is running. You can close this tab and return to TRAE.</p></body></html>"
    } else {
      # Error redirect (e.g. stale authorization tab): show a clear failure
      # page and keep listening for a callback from the newest link.
      $html = "<html><body style='font-family:sans-serif;text-align:center;padding-top:4rem'><h2 style='color:#c00'>Authorization did not complete.</h2><p>No authorization code was received" + $(if ($cbErr) { " (error: $cbErr)" }) + ". Please go back to TRAE and open the NEWEST authorization link only.</p></body></html>"
    }
    $buf = [Text.Encoding]::UTF8.GetBytes($html)
    $ctx.Response.ContentType = "text/html"
    $ctx.Response.ContentLength64 = $buf.Length
    $ctx.Response.OutputStream.Write($buf, 0, $buf.Length)
    $ctx.Response.OutputStream.Close()
  } else {
    $ctx.Response.StatusCode = 404
    $ctx.Response.Close()
  }
}
$listener.Stop()

if (-not $code) { Write-Output "RESULT: TIMEOUT"; exit 1 }
if ($q["state"] -ne $state) { Write-Output "RESULT: STATE_MISMATCH state=$($q['state']) expected=$state"; exit 1 }

# Exchange the authorization code for tokens via curl.exe with the explicit
# VPN proxy (dash.cloudflare.com is unreachable directly from this network).
$body = "grant_type=authorization_code&code=$([uri]::EscapeDataString($code))&client_id=$clientId&redirect_uri=$([uri]::EscapeDataString($redirectUri))&code_verifier=$([uri]::EscapeDataString($verifier))"
$tmpOut = Join-Path $env:TEMP ("cf_token_resp_" + [guid]::NewGuid().ToString("N") + ".json")
$curlArgs = @("-sS", "-x", $proxy, "--max-time", "90", "-o", $tmpOut, "-w", "%{http_code}", "-X", "POST", "-H", "Content-Type: application/x-www-form-urlencoded", "--data", $body, "https://dash.cloudflare.com/oauth2/token")
$httpCode = (& curl.exe @curlArgs 2>&1 | Out-String).Trim()
Write-Output "TOKEN_HTTP: $httpCode"
if ("$httpCode" -ne "200") {
  if (Test-Path $tmpOut) { Write-Output ("TOKEN_ERR_BODY: " + (Get-Content $tmpOut -Raw)) }
  Write-Output "RESULT: EXCHANGE_FAILED"
  exit 1
}
$resp = Get-Content $tmpOut -Raw | ConvertFrom-Json
Remove-Item $tmpOut -Force

$exp = (Get-Date).ToUniversalTime().AddSeconds($resp.expires_in).ToString("yyyy-MM-dd'T'HH:mm:ss.fff'Z'")
$content = Get-Content $cfgPath -Raw
$content = $content -replace 'oauth_token\s*=\s*"[^"]+"', ("oauth_token = `"$($resp.access_token)`"")
$content = $content -replace 'refresh_token\s*=\s*"[^"]+"', ("refresh_token = `"$($resp.refresh_token)`"")
$content = $content -replace 'expiration_time\s*=\s*"[^"]+"', ("expiration_time = `"$exp`"")
Set-Content -Path $cfgPath -Value $content -NoNewline
Write-Output "RESULT: OK expires=$exp"
