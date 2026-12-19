'use strict';
const { Pool } = require('pg');
const { makeApp } = require('./app');
const { pgStore } = require('./store');

const port = +process.env.PORT || 8080;
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const app = makeApp(pgStore(pool));
app.listen(port, () => console.log('nursery api on ' + port));
