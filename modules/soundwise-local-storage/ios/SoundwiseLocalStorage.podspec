Pod::Spec.new do |s|
  s.name = 'SoundwiseLocalStorage'
  s.version = '1.0.0'
  s.summary = 'On-device learner storage protection for Soundwise'
  s.author = 'Soundwise'
  s.homepage = 'https://getsoundwise.co'
  s.license = 'GPL-3.0'
  s.platforms = { :ios => '15.1' }
  s.source = { :path => '.' }
  s.static_framework = true
  s.swift_version = '5.9'
  s.source_files = '*.swift'
  s.dependency 'ExpoModulesCore'
end
