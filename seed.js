const pool = require('./db');
     const products = require('./products.json');

     async function seed() {
       try {
         // Create products table if it doesn't exist
         await pool.query(`
           CREATE TABLE IF NOT EXISTS products (
             id INT AUTO_INCREMENT PRIMARY KEY,
             name VARCHAR(255) NOT NULL,
             price DECIMAL(10, 2) NOT NULL,
             description TEXT,
             image VARCHAR(255)
           )
         `);

         // Create cart_items table if it doesn't exist
         await pool.query(`
           CREATE TABLE IF NOT EXISTS cart_items (
             id INT AUTO_INCREMENT PRIMARY KEY,
             product_id INT NOT NULL,
             quantity INT NOT NULL DEFAULT 1,
             FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
           )
         `);

         // Clear existing products
         await pool.query('DELETE FROM products');

         // Seed products
         for (const product of products) {
           await pool.query(
             'INSERT INTO products (name, price, description, image) VALUES (?, ?, ?, ?)',
             [product.name, product.price, product.description, product.image]
           );
         }
         console.log('Seeding complete');
         process.exit(0);
       } catch (error) {
         console.error('Seeding error:', error);
         process.exit(1);
       }
     }

     seed();