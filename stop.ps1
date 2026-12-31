# 2027 跨年烟花夜 · 停止本地服务
# 只关闭监听 8093-8102 的 node 进程，不会影响其它程序。

$found = $false
foreach ($p in 8093..8102) {
  $conns = Get-NetTCPConnection -LocalAddress 127.0.0.1 -LocalPort $p -State Listen -ErrorAction SilentlyContinue
  foreach ($c in $conns) {
    $procId = $c.OwningProcess
    $proc = Get-Process -Id $procId -ErrorAction SilentlyContinue
    if ($proc -and $proc.ProcessName -eq 'node') {
      Write-Host "正在停止端口 $p 上的服务（PID $procId）"
      Stop-Process -Id $procId -Force
      $found = $true
    }
  }
}

if ($found) {
  Write-Host "跨年烟花夜服务已停止。" -ForegroundColor Green
} else {
  Write-Host "没有正在运行的跨年烟花夜服务。" -ForegroundColor Yellow
}