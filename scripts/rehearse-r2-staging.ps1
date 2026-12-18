#requires -Version 5.1
$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest

$aws = 'C:\Program Files\Amazon\AWSCLIV2\aws.exe'
$approvedAccount = '7e201c91780ce3f086fc7571a7d812c5'
$approvedBucket = 'bhaktiyog-staging-images'
$approvedEndpoint = "https://$approvedAccount.r2.cloudflarestorage.com"
$account = $approvedAccount
$bucket = $approvedBucket
$endpoint = $approvedEndpoint

if ($account -ne '7e201c91780ce3f086fc7571a7d812c5' -or
    $bucket -ne 'bhaktiyog-staging-images' -or
    $endpoint -ne 'https://7e201c91780ce3f086fc7571a7d812c5.r2.cloudflarestorage.com') {
  throw 'Refusing to run: target is not the approved staging R2 account and bucket'
}
if ($env:CLOUDFLARE_ACCOUNT_ID -and $env:CLOUDFLARE_ACCOUNT_ID -ne $approvedAccount) {
  throw 'Refusing to run: current Cloudflare account does not match approved staging'
}
if (-not (Test-Path -LiteralPath $aws -PathType Leaf)) {
  throw 'Required AWS CLI executable was not found'
}
if ([string]::IsNullOrWhiteSpace($env:AWS_ACCESS_KEY_ID) -or
    [string]::IsNullOrWhiteSpace($env:AWS_SECRET_ACCESS_KEY)) {
  throw 'AWS credential environment variables are unavailable; use the authenticated owner terminal'
}
if ([string]::IsNullOrWhiteSpace($env:LOCALAPPDATA)) {
  throw 'LOCALAPPDATA is unavailable; no R2 operation was attempted'
}

$previousRegion = $env:AWS_DEFAULT_REGION
$id = [guid]::NewGuid().ToString('N')
$prefix = "release-rehearsal/$id"
$root = Join-Path $env:LOCALAPPDATA "BhaktiYog\R2-rehearsal-$id"
if (Test-Path -LiteralPath $root) { throw 'Private rehearsal directory already exists; no R2 operation was attempted' }
New-Item -ItemType Directory -Path $root -Force | Out-Null
$principal = "$env:USERDOMAIN\$env:USERNAME"
& icacls $root /inheritance:r /grant:r "$principal`:(OI)(CI)F" 2>$null | Out-Null
if ($LASTEXITCODE -ne 0) { throw 'Could not restrict the local rehearsal directory permissions' }

$owned = [System.Collections.Generic.List[string]]::new()
$manifest = [System.Collections.Generic.List[object]]::new()
$status = 'FAIL'
$failureStage = $null
$prefixVerifiedEmpty = $false
$cleanupVerified = $null
$reportPath = Join-Path $root 'sanitized-execution-report.json'

function Invoke-R2Json([string[]]$argsForAws) {
  $output = & $script:aws @argsForAws 2>&1
  $exitCode = $LASTEXITCODE
  if ($exitCode -ne 0) {
    throw "R2 request failed with exit code $exitCode; CLI response details were suppressed"
  }
  try {
    return (($output -join "`n") | ConvertFrom-Json -ErrorAction Stop)
  } catch {
    throw 'R2 returned an invalid JSON response; CLI response details were suppressed'
  }
}

$mediaPath = Join-Path $root 'fixture.png'
$statePath = Join-Path $root 'revision.json'
[IO.File]::WriteAllBytes(
  $mediaPath,
  [Convert]::FromBase64String('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/nKcAAAAASUVORK5CYII=')
)
$state = @{
  schema = 1; section = 'gallery'; id = "rehearsal-$id"; revision = 7; deleted = $false
  record = @{
    id = "rehearsal-$id"; title = 'synthetic backup fixture'; category = 'rehearsal'
    src = "/fixture/$id.png"; summary = 'synthetic'; description = 'synthetic'
  }
  updatedAt = 1
  lastOperation = @{ id = "backup-$id"; hash = 'synthetic-hash'; operation = 'save' }
}
[IO.File]::WriteAllText(
  $statePath,
  ($state | ConvertTo-Json -Compress -Depth 10),
  [Text.UTF8Encoding]::new($false)
)
$objects = @(
  @{
    kind = 'media'; source = "$prefix/source/media/fixture.png"
    restored = "$prefix/restored/media/fixture.png"; fixture = $mediaPath
    contentType = 'image/png'; cacheControl = 'public, max-age=60'
  },
  @{
    kind = 'state'; source = "$prefix/source/state/authority.json"
    restored = "$prefix/restored/state/authority.json"; fixture = $statePath
    contentType = 'application/json'; cacheControl = 'no-store'
  }
)

try {
  $failureStage = 'staging target and prefix preflight'
  $env:AWS_DEFAULT_REGION = 'auto'
  $initial = Invoke-R2Json @(
    's3api','list-objects-v2','--no-paginate','--bucket',$bucket,'--prefix',"$prefix/",
    '--endpoint-url',$endpoint,'--output','json'
  )
  $initialCount = 0
  if ($initial.PSObject.Properties.Name -contains 'Contents') {
    $initialCount = @($initial.Contents | Where-Object { $null -ne $_ }).Count
  }
  if ($initial.IsTruncated -or $initialCount -ne 0) {
    throw 'Unique rehearsal prefix was not empty or its inventory was truncated'
  }
  $prefixVerifiedEmpty = $true

  foreach ($object in $objects) {
    $failureStage = "backup and restore verification: $($object.kind)"
    $expectedBytes = (Get-Item -LiteralPath $object.fixture).Length
    $expectedHash = (Get-FileHash -LiteralPath $object.fixture -Algorithm SHA256).Hash.ToLowerInvariant()

    $owned.Add($object.source)
    Invoke-R2Json @(
      's3api','put-object','--bucket',$bucket,'--key',$object.source,'--body',$object.fixture,
      '--endpoint-url',$endpoint,'--content-type',$object.contentType,
      '--cache-control',$object.cacheControl,'--metadata',"fixture=$id",'--output','json'
    ) | Out-Null
    $sourceHead = Invoke-R2Json @(
      's3api','head-object','--bucket',$bucket,'--key',$object.source,
      '--endpoint-url',$endpoint,'--output','json'
    )
    if ($sourceHead.ContentLength -ne $expectedBytes -or
        $sourceHead.ContentType -ne $object.contentType -or
        $sourceHead.CacheControl -ne $object.cacheControl -or
        $sourceHead.Metadata.fixture -ne $id) {
      throw "Uploaded source metadata verification failed for $($object.kind)"
    }

    $backupFile = Join-Path $root "$($object.kind)-backup.bin"
    Invoke-R2Json @(
      's3api','get-object','--bucket',$bucket,'--key',$object.source,$backupFile,
      '--endpoint-url',$endpoint,'--output','json'
    ) | Out-Null
    $backupBytes = (Get-Item -LiteralPath $backupFile).Length
    $backupHash = (Get-FileHash -LiteralPath $backupFile -Algorithm SHA256).Hash.ToLowerInvariant()
    if ($backupBytes -ne $sourceHead.ContentLength -or
        $backupBytes -ne $expectedBytes -or $backupHash -ne $expectedHash) {
      throw "Backup integrity verification failed for $($object.kind)"
    }

    $owned.Add($object.restored)
    Invoke-R2Json @(
      's3api','put-object','--bucket',$bucket,'--key',$object.restored,'--body',$backupFile,
      '--endpoint-url',$endpoint,'--content-type',$sourceHead.ContentType,
      '--cache-control',$sourceHead.CacheControl,'--metadata',"fixture=$id",'--output','json'
    ) | Out-Null
    $restoredHead = Invoke-R2Json @(
      's3api','head-object','--bucket',$bucket,'--key',$object.restored,
      '--endpoint-url',$endpoint,'--output','json'
    )
    $restoredFile = Join-Path $root "$($object.kind)-restored.bin"
    Invoke-R2Json @(
      's3api','get-object','--bucket',$bucket,'--key',$object.restored,$restoredFile,
      '--endpoint-url',$endpoint,'--output','json'
    ) | Out-Null
    $restoredBytes = (Get-Item -LiteralPath $restoredFile).Length
    $restoredHash = (Get-FileHash -LiteralPath $restoredFile -Algorithm SHA256).Hash.ToLowerInvariant()
    if ($restoredBytes -ne $backupBytes -or $restoredHash -ne $backupHash -or
        $restoredHead.ContentLength -ne $sourceHead.ContentLength -or
        $restoredHead.ContentType -ne $sourceHead.ContentType -or
        $restoredHead.CacheControl -ne $sourceHead.CacheControl -or
        $restoredHead.Metadata.fixture -ne $sourceHead.Metadata.fixture) {
      throw "Restored object verification failed for $($object.kind)"
    }

    $manifest.Add([pscustomobject]@{
      kind = $object.kind
      sourceKey = $object.source
      restoredKey = $object.restored
      bytes = $backupBytes
      fixtureSha256 = $expectedHash
      backupSha256 = $backupHash
      restoredSha256 = $restoredHash
      hashesMatch = ($expectedHash -eq $backupHash -and $backupHash -eq $restoredHash)
      contentType = $sourceHead.ContentType
      cacheControl = $sourceHead.CacheControl
      customMetadata = $sourceHead.Metadata
      sourceEtag = $sourceHead.ETag
      restoredEtag = $restoredHead.ETag
      etagsExpectedToMatch = $false
    })
  }
  $status = 'PASS'
  $failureStage = $null
} catch {
  if (-not $failureStage) { $failureStage = 'preflight' }
} finally {
  $cleanupFailures = [System.Collections.Generic.List[string]]::new()
  foreach ($key in $owned) {
    try {
      $createdObject = Invoke-R2Json @(
        's3api','head-object','--bucket',$bucket,'--key',$key,
        '--endpoint-url',$endpoint,'--output','json'
      )
      if ($createdObject.Metadata.fixture -ne $id) {
        $cleanupFailures.Add($key)
        continue
      }
      & $aws s3api delete-object --bucket $bucket --key $key --endpoint-url $endpoint --output json 2>$null |
        Out-Null
      if ($LASTEXITCODE -ne 0) { $cleanupFailures.Add($key) }
    } catch {
      $cleanupFailures.Add($key)
    }
  }

  if ($prefixVerifiedEmpty -and $cleanupFailures.Count -eq 0) {
    try {
      $remaining = Invoke-R2Json @(
        's3api','list-objects-v2','--no-paginate','--bucket',$bucket,'--prefix',"$prefix/",
        '--endpoint-url',$endpoint,'--output','json'
      )
      $remainingCount = 0
      if ($remaining.PSObject.Properties.Name -contains 'Contents') {
        $remainingCount = @($remaining.Contents | Where-Object { $null -ne $_ }).Count
      }
      $cleanupVerified = (-not $remaining.IsTruncated -and $remainingCount -eq 0)
    } catch {
      $cleanupVerified = $false
    }
  } elseif ($prefixVerifiedEmpty) {
    $cleanupVerified = $false
  }

  if ($cleanupVerified -eq $false) {
    $status = 'FAIL'
    if (-not $failureStage) { $failureStage = 'owned-object cleanup verification' }
  }
  if ($previousRegion) { $env:AWS_DEFAULT_REGION = $previousRegion }
  else { Remove-Item Env:AWS_DEFAULT_REGION -ErrorAction SilentlyContinue }

  $manifestPath = Join-Path $root 'manifest.json'
  $manifest | ConvertTo-Json -Depth 10 | Set-Content -LiteralPath $manifestPath -Encoding utf8
  $report = [pscustomobject]@{
    reportVersion = 1
    result = $status
    account = $account
    bucket = $bucket
    prefix = $prefix
    fixtureCount = $objects.Count
    verifiedObjectCount = $manifest.Count
    cleanupVerified = $cleanupVerified
    cleanupFailureCount = $cleanupFailures.Count
    failureStage = $failureStage
    manifest = 'manifest.json'
    recoveryScope = 'R2 synthetic object backup/restore and byte/metadata verification only'
    casRecoveryTested = $false
    kvRecoveryTested = $false
    credentialsIncluded = $false
  }
  $report | ConvertTo-Json -Depth 10 | Set-Content -LiteralPath $reportPath -Encoding utf8
}

if ($status -ne 'PASS') {
  throw "R2 staging rehearsal FAILED; sanitized execution report: $reportPath"
}
Write-Output "R2 staging object-copy rehearsal PASS; sanitized execution report: $reportPath"
