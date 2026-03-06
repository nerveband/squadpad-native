Pod::Spec.new do |s|
  s.name           = 'ExpoUdp'
  s.version        = '0.1.0'
  s.summary        = 'UDP socket module for Expo'
  s.description    = 'Native UDP socket support for BombSquad game protocol'
  s.author         = 'SquadPad'
  s.homepage       = 'https://squadpad.org'
  s.platforms      = { :ios => '15.1' }
  s.source         = { git: '' }
  s.static_framework = true
  s.source_files   = '**/*.swift'
  s.dependency 'ExpoModulesCore'
  s.swift_version  = '5.9'
end
