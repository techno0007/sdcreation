#!/usr/bin/env node

import https from 'https';
import fs from 'fs';
import path from 'path';

// Configuration
const RENDER_API_KEY = process.env.RENDER_API_KEY;
const SERVICE_ID = process.env.RENDER_SERVICE_ID;

if (!RENDER_API_KEY || !SERVICE_ID) {
  console.error('❌ Missing environment variables:');
  console.error('   RENDER_API_KEY - Your Render API key');
  console.error('   RENDER_SERVICE_ID - Your Render service ID');
  console.error('');
  console.error('Get these from: https://dashboard.render.com/account/api-keys');
  process.exit(1);
}

async function deployToRender() {
  console.log('🚀 Starting deployment to Render...');
  
  try {
    // Trigger deployment
    const deployData = JSON.stringify({
      clearCache: 'do_not_clear'
    });

    const options = {
      hostname: 'api.render.com',
      port: 443,
      path: `/v1/services/${SERVICE_ID}/deploys`,
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${RENDER_API_KEY}`,
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(deployData)
      }
    };

    const req = https.request(options, (res) => {
      let data = '';
      
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        if (res.statusCode === 201) {
          const response = JSON.parse(data);
          console.log('✅ Deployment triggered successfully!');
          console.log(`🔗 Deployment ID: ${response.id}`);
          console.log(`🌐 Service URL: https://dashboard.render.com/web/${SERVICE_ID}`);
          console.log('⏳ Check the dashboard for deployment progress...');
        } else {
          console.error('❌ Deployment failed:', data);
        }
      });
    });

    req.on('error', (error) => {
      console.error('❌ Request failed:', error.message);
    });

    req.write(deployData);
    req.end();
    
  } catch (error) {
    console.error('❌ Deployment error:', error.message);
  }
}

// Run deployment
deployToRender(); 