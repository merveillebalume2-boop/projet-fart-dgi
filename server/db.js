const datastore = require('nedb-promises');
const path = require('path');

const dbPath = (name) => path.join(__dirname, 'data', `${name}.db`);

const db = {
  users: datastore.create({ filename: dbPath('users'), autoload: true }),
  clients: datastore.create({ filename: dbPath('clients'), autoload: true }),
  products: datastore.create({ filename: dbPath('products'), autoload: true }),
  invoices: datastore.create({ filename: dbPath('invoices'), autoload: true })
};

module.exports = db;
