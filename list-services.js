#!/usr/bin/env node

import https from 'https';

// Configuration
const RENDER_API_KEY = process.env.RENDER_API_KEY;

if (!RENDER_API_KEY) {
  console.error('❌ Missing RENDER_API_KEY environment variable');
  process.exit(1);
}

async function listServices() {
  console.log('📋 Listing your Render services...');

  try {
    const options = {
      hostname: 'api.render.com',
      port: 443,
      path: '/v1/services',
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
          console.log('✅ Services retrieved!');
          
          if (response.length === 0) {
            console.log('📝 No services found. Create a new service first.');
            console.log('🌐 Go to: https://dashboard.render.com/new/web-service');
          } else {
            console.log('\n📋 Your Services:');
            console.log('================');
            
            response.forEach((service, index) => {
              console.log(`${index + 1}. ${service.service.name}`);
              console.log(`   ID: ${service.service.id}`);
              console.log(`   Type: ${service.service.type}`);
              console.log(`   Status: ${service.service.status}`);
              console.log(`   URL: ${service.service.serviceUrl || 'N/A'}`);
              console.log('');
            });
            
            console.log('💡 To use a service for deployment:');
            console.log('   $env:RENDER_SERVICE_ID="<service-id>"');
          }
          
        } else {
          console.error('❌ Failed to list services:', data);
        }
      });
    });

    req.on('error', (error) => {
      console.error('❌ Request failed:', error.message);
    });

    req.end();

  } catch (error) {
    console.error('❌ Error listing services:', error.message);
  }
}

// Run service listing
listServices(); 