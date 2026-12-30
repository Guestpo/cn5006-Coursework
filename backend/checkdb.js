const m = require('mongoose');
const c = require('./Mongodbconnect');
c().then(async () => {
  console.log('Connected to:', m.connection.name);
  const n = await m.connection.db.collection('PatientData').countDocuments();
  console.log('PatientData count:', n);
  const cardiology = await m.connection.db.collection('PatientData').countDocuments({ Department: 'Cardiology' });
  console.log('Cardiology count:', cardiology);
  process.exit(0);
}).catch(e => { console.error(e); process.exit(1); });
