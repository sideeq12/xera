require('dotenv').config();

console.log('=== Environment Variable Test ===');
console.log('ASSEMBLY_API_KEY:', process.env.ASSEMBLY_API_KEY);
console.log('PORT:', process.env.PORT);
console.log('');
console.log('API Key loaded?', process.env.ASSEMBLY_API_KEY ? 'YES ✓' : 'NO ✗');
console.log('');

if (process.env.ASSEMBLY_API_KEY) {
  console.log('✓ Environment variables are loading correctly!');
  console.log('You can now run: npm start');
} else {
  console.log('✗ Problem: .env file is not being read');
  console.log('Make sure .env file is in the backend folder');
}
