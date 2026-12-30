# writes data/files.json: every file the game may load, with its size
param([string]$Root)
$o=[ordered]@{};foreach($d in 'css','data','effects','fonts','images','js','sprites'){Get-ChildItem -Recurse -File (Join-Path $Root $d)|Sort-Object FullName|%{$n=$_.FullName.Substring($Root.Length+1).Replace('\','/');if($n -ne 'data/files.json'){$o[$n]=$_.Length}}}
$o['manifest.webmanifest']=(Get-Item (Join-Path $Root 'manifest.webmanifest')).Length
[IO.File]::WriteAllText((Join-Path $Root 'data\files.json'),(ConvertTo-Json @{files=$o} -Compress),(New-Object Text.UTF8Encoding $false));"$($o.Count) files"