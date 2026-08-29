const express = require('express');
const app = express();
const port = 3000;
app.use(express.json());
const mysql2 = require('mysql2/promise');

let db;

async function dbinitialize() {
  try {
    const connection = await mysql2.createConnection({
      host: "localhost",
      user: "root",
      password: "As828828"
    });


    await connection.query(`
            CREATE DATABASE IF NOT EXISTS store_db
        `);

    await connection.end();

    db = mysql2.createPool({
      host: "localhost",
      user: "root",
      password: "As828828",
      database: "store_db",
      connectionLimit: 10,
      waitForConnections: true,
      queueLimit: 0
    });

    await db.query(`
    CREATE TABLE IF NOT EXISTS Suppliers (
        SupplierID INT PRIMARY KEY AUTO_INCREMENT,
        SupplierName VARCHAR(255),
        ContactNumber VARCHAR(11)
    )
`);

    await db.query(`
    CREATE TABLE IF NOT EXISTS Products (
        ProductID INT PRIMARY KEY AUTO_INCREMENT,
        ProductName VARCHAR(255),
        Price DECIMAL(10, 2),
        StockQuantity INT,
        SupplierID INT,
        FOREIGN KEY (SupplierID)
            REFERENCES Suppliers(SupplierID)
    )
`);

    await db.query(`
    CREATE TABLE IF NOT EXISTS Sales (
        SaleID INT PRIMARY KEY AUTO_INCREMENT,
        ProductID INT,
        QuantitySold INT,
        SaleDate DATE,
        FOREIGN KEY (ProductID)
            REFERENCES Products(ProductID)
    )
`);







    console.log("Database and tables created successfully");

  } catch (error) {

    console.error("Database initialization failed:", error);

    process.exit(1);
  }
}






// products ---------------------------------------------------------------------------------------------------------






app.post('/addproduct', async (req, res) => {
  const { ProductName, Price, StockQuantity, SupplierID } = req.body;

  try {
    const [result] = await db.query(
      "INSERT INTO Products (ProductName, Price, StockQuantity , SupplierID) VALUES (?, ?, ?, ?)",
      [ProductName, Price, StockQuantity, SupplierID]
    );
    res.status(201).json({ id: result.insertId, ProductName, Price, StockQuantity, SupplierID });
  } catch (error) {
    console.error("Error adding product:", error);
    res.status(500).json({ message: "Error adding product" });
  }
});






app.get('/products', async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM Products");
    res.json(rows);
  } catch (error) {
    console.error("Error fetching products:", error);
    res.status(500).json({ message: "Error fetching products" });
  }
});







app.get('/products/:id', async (req, res) => {
  const productId = req.params.id;

  try {
    const [rows] = await db.query("SELECT * FROM Products WHERE ProductID = ?", [productId]);
    if (rows.length === 0) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.json(rows[0]);
  } catch (error) {
    console.error("Error fetching product:", error);
    res.status(500).json({ message: "Error fetching product" });
  }
});


app.put("/products/:id", async (req, res) => {

  const {
    ProductName,
    Price,
    StockQuantity,
    SupplierID
  } = req.body;

  try {

    const [result] = await db.query(
      `UPDATE Products
             SET ProductName = ?,
                 Price = ?,
                 StockQuantity = ?,
                 SupplierID = ?
             WHERE ProductID = ?`,
      [
        ProductName,
        Price,
        StockQuantity,
        SupplierID,
        req.params.id
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Product not found"
      });
    }

    res.json({
      message: "Product updated successfully"
    });

  } catch (error) {

    console.error("Error updating product:", error);

    res.status(500).json({
      message: "Error updating product"
    });
  }
});



app.delete("/products/:id", async (req, res) => {

  try {

    const [result] = await db.query(
      `DELETE FROM Products
             WHERE ProductID = ?`,
      [req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Product not found"
      });
    }

    res.json({
      message: "Product deleted successfully"
    });

  } catch (error) {

    console.error("Error deleting product:", error);

    res.status(500).json({
      message: "Error deleting product"
    });
  }
});




// Suppliers ---------------------------------------------------------------------------------------------------------




app.post('/addsupplier', async (req, res) => {
  const { SupplierName, ContactNumber } = req.body;

  try {
    const [result] = await db.query(
      "INSERT INTO Suppliers (SupplierName, ContactNumber) VALUES (?, ?)",
      [SupplierName, ContactNumber]
    );
    res.status(201).json({ id: result.insertId, SupplierName, ContactNumber });
  } catch (error) {
    console.error("Error adding supplier:", error);
    res.status(500).json({ message: "Error adding supplier" });
  }
});



app.get('/suppliers', async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM Suppliers");
    res.json(rows);
  } catch (error) {
    console.error("Error fetching suppliers:", error);
    res.status(500).json({ message: "Error fetching suppliers" });
  }
});



app.put("/suppliers/:id", async (req, res) => {

  const {
    SupplierName, ContactNumber
  } = req.body;

  try {

    const [result] = await db.query(
      `UPDATE Suppliers
             SET SupplierName = ?,
                 ContactNumber = ?
             WHERE SupplierID = ?`,
      [
        SupplierName,
        ContactNumber,
        req.params.id
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Supplier not found"
      });
    }

    res.json({
      message: "Supplier updated successfully"
    });

  } catch (error) {

    console.error("Error updating supplier:", error);

    res.status(500).json({
      message: "Error updating supplier"
    });
  }
});



app.delete("/suppliers/:id", async (req, res) => {

  try {

    const [result] = await db.query(
      `DELETE FROM Suppliers
             WHERE SupplierID = ?`,
      [req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Supplier not found"
      });
    }

    res.json({
      message: "Supplier deleted successfully"
    });

  } catch (error) {

    console.error("Error deleting supplier:", error);

    res.status(500).json({
      message: "Error deleting supplier"
    });
  }
});







// sales ---------------------------------------------------------------------------------------------------------




app.post('/addsale', async (req, res) => {

  const { ProductID, QuantitySold, SaleDate } = req.body;

  try {
    const [products] = await db.query(
      "SELECT * FROM Products WHERE ProductID = ?",
      [ProductID]
    );


    if (products.length === 0) {
      return res.status(404).json({
        message: "Product not found"
      });
    }

    const product = products[0];


    if (QuantitySold > product.StockQuantity) {
      return res.status(400).json({
        message: "Not enough stock",
        availableStock: product.StockQuantity,
        requestedQuantity: QuantitySold
      });
    }


    const [result] = await db.query(
      `INSERT INTO Sales
             (ProductID, QuantitySold, SaleDate)
             VALUES (?, ?, ?)`,
      [ProductID, QuantitySold, SaleDate]
    );


    await db.query(
      `UPDATE Products
             SET StockQuantity = StockQuantity - ?
             WHERE ProductID = ?`,
      [QuantitySold, ProductID]
    );


    res.status(201).json({
      message: "Sale created successfully",
      SaleID: result.insertId,
      ProductID,
      QuantitySold,
      SaleDate,
      remainingStock: product.StockQuantity - QuantitySold
    });

  } catch (error) {

    console.error("Error adding sale:", error);

    res.status(500).json({
      message: "Error adding sale"
    });
  }
});




app.get('/sales', async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM Sales");
    res.json(rows);
  } catch (error) {
    console.error("Error fetching sales:", error);
    res.status(500).json({ message: "Error fetching sales" });
  }
});


app.get('/sales/product/:productId', async (req, res) => {
  const productId = req.params.productId;

  try {
    const [rows] = await db.query("SELECT * FROM Sales WHERE ProductID = ?", [productId]);
    if (rows.length === 0) {
      return res.status(404).json({ message: "Sale not found" });
    }
    res.json(rows[0]);
  } catch (error) {
    console.error("Error fetching sale:", error);
    res.status(500).json({ message: "Error fetching sale" });
  }
});




















// Database Modifications --------------------------------------------------------------------------------------------




app.post('/add-category', async (req, res) => {

  try {

    await db.query(`
            ALTER TABLE Products
            ADD Category VARCHAR(100)
        `);

    res.json({
      message: "Category column added successfully"
    });

  } catch (error) {

    console.error("Error adding Category:", error);

    res.status(500).json({
      message: "Error adding Category"
    });
  }
});


app.delete('/remove-category', async (req, res) => {

  try {

    await db.query(`
            ALTER TABLE Products
            DROP COLUMN Category
        `);

    res.json({
      message: "Category column removed successfully"
    });

  } catch (error) {

    console.error("Error removing Category:", error);

    res.status(500).json({
      message: "Error removing Category"
    });
  }
});




app.put('/change-contact-number', async (req, res) => {

  try {

    await db.query(`
            ALTER TABLE Suppliers
            MODIFY ContactNumber VARCHAR(15)
        `);

    res.json({
      message: "ContactNumber changed to VARCHAR(15)"
    });

  } catch (error) {

    console.error("Error changing ContactNumber:", error);

    res.status(500).json({
      message: "Error changing ContactNumber"
    });
  }
});




app.put('/product-name-not-null', async (req, res) => {

  try {

    await db.query(`
            ALTER TABLE Products
            MODIFY ProductName VARCHAR(255) NOT NULL
        `);

    res.json({
      message: "ProductName is now NOT NULL"
    });

  } catch (error) {

    console.error("Error modifying ProductName:", error);

    res.status(500).json({
      message: "Error modifying ProductName"
    });
  }
});









app.put('/breadPrice', async (req, res) => {

  try {

    const [result] = await db.query(
      `UPDATE Products
             SET Price = ?
             WHERE ProductName = ?`,
      [25.00, 'Bread']
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Bread not found"
      });
    }

    res.json({
      message: "Bread price updated successfully"
    });

  } catch (error) {

    console.error("Error updating Bread price:", error);

    res.status(500).json({
      message: "Error updating Bread price"
    });
  }
});











app.delete('/eggs', async (req, res) => {

  try {
    const [products] = await db.query(
      `SELECT ProductID
             FROM Products
             WHERE ProductName = ?`,
      ['Eggs']
    );

    if (products.length === 0) {
      return res.status(404).json({
        message: "Eggs not found"
      });
    }

    const productId = products[0].ProductID;

    await db.query(
      `DELETE FROM Sales
             WHERE ProductID = ?`,
      [productId]
    );


    await db.query(
      `DELETE FROM Products
             WHERE ProductID = ?`,
      [productId]
    );

    res.json({
      message: "Eggs and its sales deleted successfully"
    });

  } catch (error) {

    console.error("Error deleting Eggs:", error);

    res.status(500).json({
      message: "Error deleting Eggs"
    });
  }
});










app.get('/reports/total-sales', async (req, res) => {

  try {

    const [rows] = await db.query(`
            SELECT
                ProductID,
                SUM(QuantitySold) AS TotalQuantitySold
            FROM Sales
            GROUP BY ProductID
        `);

    res.json(rows);

  } catch (error) {

    console.error("Error generating total sales report:", error);

    res.status(500).json({
      message: "Error generating total sales report"
    });
  }
});












app.get('/reports/highest-stock', async (req, res) => {

  try {

    const [rows] = await db.query(`
            SELECT *
            FROM Products
            WHERE StockQuantity = (
                SELECT MAX(StockQuantity)
                FROM Products
            )
        `);

    res.json(rows);

  } catch (error) {

    console.error("Error generating highest stock report:", error);

    res.status(500).json({
      message: "Error generating highest stock report"
    });
  }
});



















app.get('/reports/suppliers-starting-f', async (req, res) => {

  try {

    const [rows] = await db.query(`
            SELECT *
            FROM Suppliers
            WHERE SupplierName LIKE 'F%'
        `);

    res.json(rows);

  } catch (error) {

    console.error("Error generating supplier report:", error);

    res.status(500).json({
      message: "Error generating supplier report"
    });
  }
});
















app.get('/reports/never-sold', async (req, res) => {

  try {

    const [rows] = await db.query(`
            SELECT Products.*
            FROM Products
            LEFT JOIN Sales
                ON Products.ProductID = Sales.ProductID
            WHERE Sales.ProductID IS NULL
        `);

    res.json(rows);

  } catch (error) {

    console.error("Error generating never-sold report:", error);

    res.status(500).json({
      message: "Error generating never-sold report"
    });
  }
});













app.get('/reports/sales-details', async (req, res) => {

  try {

    const [rows] = await db.query(`
            SELECT
                Products.ProductName,
                Sales.QuantitySold,
                Sales.SaleDate
            FROM Sales
            JOIN Products
                ON Sales.ProductID = Products.ProductID
        `);

    res.json(rows);

  } catch (error) {

    console.error("Error generating sales report:", error);

    res.status(500).json({
      message: "Error generating sales report"
    });
  }
});















app.get('/', (req, res) => {
  return res.json({ message: 'home route' });
});


app.all('/{*dummy}', (req, res) => {
  return res.status(404).json({ message: 'invalid route' });
});











dbinitialize().then(() => {
  app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
  });
});