source 'https://rubygems.org'

# Cocoapods/Ruby version used for `pod install`. Match your local Ruby (rbenv/rvm/asdf).
ruby '>= 2.6.10'

# Exclude problematic versions of cocoapods and activesupport that cause build failures.
gem 'cocoapods', '>= 1.13', '!= 1.15.0', '!= 1.15.1'
gem 'activesupport', '>= 6.1.7.5', '!= 7.1.0'
gem 'xcodeproj', '< 1.26.0'
gem 'concurrent-ruby', '< 1.3.4'

# Ruby 3.4 removed these from the default gems; CocoaPods/CFPropertyList still need them.
gem 'bigdecimal'
gem 'logger'
gem 'benchmark'
gem 'mutex_m'
gem 'nkf'
gem 'base64'
