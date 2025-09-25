#!/usr/bin/env node

const fs = require('fs')
const path = require('path')
const { execSync } = require('child_process')

console.log('🚀 Setting up JessicaAI development environment...')

// Check for required environment variables
function checkEnvFile() {
  const envPath = path.join(process.cwd(), '.env.local')
  if (!fs.existsSync(envPath)) {
    console.log('📝 Creating .env.local from template...')
    const templatePath = path.join(process.cwd(), '.env.example')
    if (fs.existsSync(templatePath)) {
      fs.copyFileSync(templatePath, envPath)
      console.log('✅ .env.local created. Please fill in your API keys.')
    } else {
      console.error('❌ .env.example not found!')
      process.exit(1)
    }
  } else {
    console.log('✅ .env.local exists')
  }
}

// Install Husky git hooks
function setupGitHooks() {
  try {
    execSync('npx husky install', { stdio: 'inherit' })
    console.log('✅ Git hooks installed')
  } catch (error) {
    console.log('⚠️ Could not install git hooks:', error.message)
  }
}

// Check if Supabase CLI is installed
function checkSupabase() {
  try {
    execSync('supabase --version', { stdio: 'pipe' })
    console.log('✅ Supabase CLI is installed')
  } catch (error) {
    console.log('⚠️ Supabase CLI not found. Install with: npm install -g supabase')
  }
}

// Main setup function
async function setup() {
  try {
    checkEnvFile()
    setupGitHooks()
    checkSupabase()

    console.log('\n🎉 Development environment setup complete!')
    console.log('\nNext steps:')
    console.log('1. Fill in your API keys in .env.local')
    console.log('2. Run: supabase start')
    console.log('3. Run: npm run db:reset')
    console.log('4. Run: npm run dev')

  } catch (error) {
    console.error('❌ Setup failed:', error.message)
    process.exit(1)
  }
}

setup()