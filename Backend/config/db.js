require('dotenv').config();
const { Sequelize } = require('sequelize');

const sequelize = new Sequelize(
  process.env.DB_NAME,           
  process.env.DB_USER,           
  process.env.DB_PASSWORD,       
  {  
    dialect: 'mssql',   
    host: process.env.DB_HOST,               
    port: parseInt(process.env.DB_PORT) || 1433,  
    dialectOptions: {

        encrypt: true,                      
        trustServerCertificate: true,        
    },
    logging: false, // Optional: remove SQL logs
  }
);

async function testConnection() {
  try {
    await sequelize.authenticate();
    console.log(' MSSQL connection established successfully.');
  } catch (err) {
    console.error(' Unable to connect to the database:', err);
  }
}

testConnection();

module.exports = sequelize;




