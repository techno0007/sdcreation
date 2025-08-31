#!/usr/bin/env node

import https from 'https';
import readline from 'readline';

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

console.log('🔐 Render Authentication Setup');
console.log('==============================\n');

// Function to get API key from user
function getApiKey() {
  return new Promise((resolve) => {
    rl.question('Enter your Render API Key (starts with rnd_): ', (apiKey) => {
      resolve(apiKey.trim());
    });
  });
}

// Function to test API key
async function testApiKey(apiKey) {
  return new Promise((resolve) => {
    const options = {
      hostname: 'api.render.com',
      port: 443,
      path: '/v1/services',
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      }
    };

    const req = https.request(options, (res) => {
      let data = '';
      
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        if (res.statusCode === 200) {
          resolve({ success: true, data: JSON.parse(data) });
        } else {
          resolve({ success: false, error: data });
        }
      });
    });

    req.on('error', (error) => {
      resolve({ success: false, error: error.message });
    });

    req.end();
  });
}

// Function to list services
function listServices(services) {
  console.log('\n📋 Your Render Services:');
  console.log('========================');
  
  if (services.length === 0) {
    console.log('No services found. Create a new service first.');
    return null;
  }
  
  services.forEach((service, index) => {
    console.log(`${index + 1}. ${service.service.name} (${service.service.id})`);
    console.log(`   Type: ${service.service.type}`);
    console.log(`   Status: ${service.service.status}`);
    console.log(`   URL: ${service.service.serviceUrl || 'N/A'}\n`);
  });
  
  return services;
}

// Function to select service
function selectService(services) {
  return new Promise((resolve) => {
    rl.question('Select service number (or press Enter to create new): ', (answer) => {
      const index = parseInt(answer) - 1;
      if (answer.trim() === '' || isNaN(index) || index < 0 || index >= services.length) {
        resolve(null); // Create new service
      } else {
        resolve(services[index].service.id);
      }
    });
  });
}

// Main authentication flow
async function authenticate() {
  try {
    // Get API key
    const apiKey = await getApiKey();
    
    if (!apiKey.startsWith('rnd_')) {
      console.log('❌ Invalid API key format. API key should start with "rnd_"');
      rl.close();
      return;
    }
    
    console.log('\n🔍 Testing API key...');
    
    // Test the API key
    const testResult = await testApiKey(apiKey);
    
    if (!testResult.success) {
      console.log('❌ Authentication failed:', testResult.error);
      rl.close();
      return;
    }
    
    console.log('✅ Authentication successful!');
    
    // List services
    const services = listServices(testResult.data);
    const selectedServiceId = await selectService(services || []);
    
    // Save credentials
    console.log('\n💾 Saving credentials...');
    
    // Set environment variables
    process.env.RENDER_API_KEY = apiKey;
    if (selectedServiceId) {
      process.env.RENDER_SERVICE_ID = selectedServiceId;
      console.log(`✅ Service ID set: ${selectedServiceId}`);
    }
    
    console.log('✅ API Key saved successfully!');
    console.log('\n📝 Next steps:');
    console.log('1. Create a new service if you selected "create new"');
    console.log('2. Run: npm run deploy');
    console.log('3. Or set environment variables permanently:');
    console.log(`   $env:RENDER_API_KEY="${apiKey}"`);
    if (selectedServiceId) {
      console.log(`   $env:RENDER_SERVICE_ID="${selectedServiceId}"`);
    }
    
  } catch (error) {
    console.error('❌ Authentication error:', error.message);
  } finally {
    rl.close();
  }
}

// Run authentication
authenticate(); 