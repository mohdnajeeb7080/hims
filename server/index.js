const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
require('dotenv').config();

const express = require('express');
const fs = require('fs');
const { createTables } = require('./db');
const { addSampleData } = require('./seed');
const makeCrudRoutes = require('./routes/crud');
const tables = require('./tables');

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 5002;

app.use('/api', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/patient-file', require('./routes/patientFile'));
app.use('/api/dashboard', require('./routes/dashboard'));
app.use('/api/prescriptions', require('./routes/pharmacy'));

for (const tableName in tables) {
  app.use('/api/' + tableName, makeCrudRoutes(tableName, tables[tableName]));
}

const distFolder = path.join(__dirname, '..', 'client', 'dist');
if (fs.existsSync(distFolder)) {
  app.use(express.static(distFolder));
  app.get(/^(?!\/api).*/, function (req, res) {
    res.sendFile(path.join(distFolder, 'index.html'));
  });
} else {
  app.get('/', function (req, res) {
    res.send('Run "npm run setup" first to build the website.');
  });
}

async function start() {
  try {
    await createTables();
    await addSampleData();
    app.listen(PORT, function () {
      console.log('HIMS running on http://localhost:' + PORT);
    });
  } catch (err) {
    console.error('Could not connect to PostgreSQL:', err.message);
    process.exit(1);
  }
}

start();
