#!/usr/bin/env node

import https from 'https';

// Configuration
const RENDER_API_KEY = process.env.RENDER_API_KEY;

if (!RENDER_API_KEY) {
  console.error('❌ Missing RENDER_API_KEY environment variable');
  process.exit(1);
}

async function getUserInfo() {
  console.log('🔍 Getting user information...');

  try {
    const options = {
      hostname: 'api.render.com',
      port: 443,
      path: '/v1/user',
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${RENDER_API_KEY}`,
        'Content-Type': 'application/json'
      }
    };

    const req = https.request(options, (res) => {
      let data = '';

      res.on('data', (chunk) => {
        data += chunk;
      });

      res.on('end', () => {
        console.log(`📥 Response status: ${res.statusCode}`);
        
        if (res.statusCode === 200) {
          const response = JSON.parse(data);
          console.log('✅ User information retrieved!');
          console.log(`👤 User ID: ${response.user.id}`);
          console.log(`📧 Email: ${response.user.email}`);
          console.log(`🏢 Account: ${response.user.accountId}`);
          
          // Save user ID for service creation
          process.env.RENDER_USER_ID = response.user.id;
          console.log(`\n💾 User ID saved: ${response.user.id}`);
          
        } else {
          console.error('❌ Failed to get user info:', data);
        }
      });
    });

    req.on('error', (error) => {
      console.error('❌ Request failed:', error.message);
    });

    req.end();

  } catch (error) {
    console.error('❌ Error getting user info:', error.message);
  }
}

// Run user info retrieval
getUserInfo(); 