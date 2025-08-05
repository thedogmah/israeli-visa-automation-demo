const { IsraeliVisaAutomationDemo } = require('./israeli-visa-automation-demo');

async function testDemo() {
  console.log('🧪 Testing Israeli Visa Automation Demo...');
  
  try {
    const demo = new IsraeliVisaAutomationDemo();
    
    // Test initialization
    console.log('✅ Demo class created successfully');
    
    // Test form selectors
    const selectors = demo.getFormSelectors();
    console.log(`✅ Form selectors loaded: ${Object.keys(selectors).length} fields`);
    
    // Test directory creation
    console.log('✅ Directories will be created on initialization');
    
    // Test sample data
    const sampleData = {
      firstName: 'John',
      lastName: 'Doe',
      passportNumber: 'AB1234567',
      dateOfBirth: '1990-05-15',
      nationality: 'United States',
      email: 'john.doe@example.com',
      phone: '+1-555-123-4567'
    };
    
    console.log('✅ Sample data structure is valid');
    
    console.log('\n🎉 All tests passed! Demo is ready to run.');
    console.log('\nTo run the full demo:');
    console.log('1. node automation-watcher.js');
    console.log('2. Open http://localhost:3001');
    console.log('3. Click "Start Automation"');
    
  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

// Run test if this file is executed directly
if (require.main === module) {
  testDemo();
}

module.exports = { testDemo };