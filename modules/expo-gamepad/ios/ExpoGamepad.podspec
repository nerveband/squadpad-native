Pod::Spec.new do |s|
  s.name           = 'ExpoGamepad'
  s.version        = '0.1.0'
  s.summary        = 'Game controller module for Expo'
  s.description    = 'Physical game controller support for SquadPad'
  s.author         = 'SquadPad'
  s.homepage       = 'https://squadpad.org'
  s.platforms      = { :ios => '15.1' }
  s.source         = { git: '' }
  s.static_framework = true
  s.source_files   = '**/*.swift'
  s.dependency 'ExpoModulesCore'
  s.swift_version  = '5.9'
  s.frameworks     = 'GameController'
end
