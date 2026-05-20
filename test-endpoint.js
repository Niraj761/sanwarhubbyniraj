const response = await fetch('http://localhost:5000/api/salons/c9b2ebb8-b7a7-4ac0-8e9f-4e12b6ede1fb/add-predefined-services', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    services: [
      {
        predefinedServiceId: 'basic-haircut',
        price: 350,
        duration: 30
      }
    ]
  })
});

const status = response.status;
const text = await response.text();

console.log('Status:', status);
console.log('Response:', text);
