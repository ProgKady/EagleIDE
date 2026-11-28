# Rebuilds js/model-*.js from the .glb files in assets/models (needed only when opening the site by double-click)
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$map = @{ "bird" = "bird.glb"; "eagle" = "bald-eagle.glb" }
foreach ($key in $map.Keys) {
  $f = Join-Path $root ("assets\models\" + $map[$key])
  if (Test-Path $f) {
    $b64 = [Convert]::ToBase64String([IO.File]::ReadAllBytes($f))
    $js = "window.KADY_MODELS=window.KADY_MODELS||{};window.KADY_MODELS[`"$key`"]=`"$b64`";"
    [IO.File]::WriteAllText((Join-Path $root ("js\model-" + $key + ".js")), $js)
    Write-Host "updated $key  <-  $($map[$key])"
  } else { Write-Host "missing: $f" }
}
