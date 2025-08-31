#!/usr/bin/env node

import https from 'https';

// Configuration
const RENDER_API_KEY = process.env.RENDER_API_KEY;

if (!RENDER_API_KEY) {
  console.error('❌ Missing RENDER_API_KEY environment variable');
  process.exit(1);
}

async function createSDCreationService() {
  console.log('🚀 Creating SD Creation service...');

  try {
    // Service configuration for SD Creation
    const serviceData = JSON.stringify({
      name: "sdcreation-website",
      type: "web_service",
      env: "node",
      plan: "free"
    });

    console.log('📤 Sending request with data:', serviceData);

    const options = {
      hostname: 'api.render.com',
      port: 443,
      path: '/v1/services',
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${RENDER_API_KEY}`,
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(serviceData)
      }
    };

    const req = https.request(options, (res) => {
      let data = '';

      res.on('data', (chunk) => {
        data += chunk;
      });

      res.on('end', () => {
        console.log(`📥 Response status: ${res.statusCode}`);
        console.log(`📥 Response data: ${data}`);
        
        if (res.statusCode === 201) {
          const response = JSON.parse(data);
          console.log('✅ SD Creation service created successfully!');
          console.log(`🔗 Service ID: ${response.service.id}`);
          console.log(`🌐 Service URL: ${response.service.serviceUrl}`);
          console.log(`📊 Dashboard: https://dashboard.render.com/web/${response.service.id}`);
          
          // Set the service ID as environment variable
          process.env.RENDER_SERVICE_ID = response.service.id;
          console.log(`\n💾 Service ID saved: ${response.service.id}`);
          console.log('\n📝 Next steps:');
          console.log('1. Connect your GitHub repository in Render dashboard');
          console.log('2. Set environment variables in Render dashboard');
          console.log('3. Deploy: npm run deploy');
          
        } else {
          console.error('❌ Failed to create service:', data);
          console.log('\n💡 Alternative: Use existing service');
          console.log('   $env:RENDER_SERVICE_ID="srv-d2fv320dl3ps73em8rh0"');
        }
      });
    });

    req.on('error', (error) => {
      console.error('❌ Request failed:', error.message);
    });

    req.write(serviceData);
    req.end();

  } catch (error) {
    console.error('❌ Service creation error:', error.message);
  }
}

// Run service creation
createSDCreationService(); 