import express from "express";
import { db } from "./config/db.js";

const app = express();

app.use(express.json());

// =====================================
// TEST DATABASE CONNECTION
// =====================================

app.get("/test-db", async (req, res) => {
  const [result] = await db.execute("SELECT 1");

  res.json({
    message: "Database connected successfully",
    result
  });
});


// =====================================
// PRODUCTS CRUD
// =====================================

// 1. Create Product
app.post("/products", async (req, res) => {
  const { ProductName, Price, StockQuantity, SupplierID } = req.body;

  const [result] = await db.execute(
    "INSERT INTO Products (ProductName, Price, StockQuantity, SupplierID) VALUES (?, ?, ?, ?)",
    [ProductName, Price, StockQuantity, SupplierID ?? null]
  );

  res.status(201).json({
    message: "Product created successfully",
    ProductID: result.insertId
  });
});

// 2. Get All Products
app.get("/products", async (req, res) => {
  const [result] = await db.execute(
    "SELECT * FROM Products"
  );

  res.json(result);
});

// 3. Get Product By ID
app.get("/products/:id", async (req, res) => {
  const [result] = await db.execute(
    "SELECT * FROM Products WHERE ProductID = ?",
    [req.params.id]
  );

  if (result.length === 0) {
    return res.status(404).json({
      message: "Product not found"
    });
  }

  res.json(result[0]);
});

// 4. Update Product
app.patch("/products/:id", async (req, res) => {
  const { ProductName, Price, StockQuantity, SupplierID } = req.body;

  const [result] = await db.execute(
    `UPDATE Products SET
      ProductName = COALESCE(?, ProductName),
      Price = COALESCE(?, Price),
      StockQuantity = COALESCE(?, StockQuantity),
      SupplierID = COALESCE(?, SupplierID)
    WHERE ProductID = ?`,
    [
      ProductName ?? null,
      Price ?? null,
      StockQuantity ?? null,
      SupplierID ?? null,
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
});

// 5. Delete Product
app.delete("/products/:id", async (req, res) => {
  const [result] = await db.execute(
    "DELETE FROM Products WHERE ProductID = ?",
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
});


// =====================================
// SUPPLIERS CRUD
// =====================================

// 1. Create Supplier
app.post("/suppliers", async (req, res) => {
  const { SupplierName, ContactNumber } = req.body;

  const [result] = await db.execute(
    "INSERT INTO Suppliers (SupplierName, ContactNumber) VALUES (?, ?)",
    [SupplierName, ContactNumber]
  );

  res.status(201).json({
    message: "Supplier created successfully",
    SupplierID: result.insertId
  });
});

// 2. Get All Suppliers
app.get("/suppliers", async (req, res) => {
  const [result] = await db.execute(
    "SELECT * FROM Suppliers"
  );

  res.json(result);
});

// 3. Update Supplier
app.patch("/suppliers/:id", async (req, res) => {
  const { SupplierName, ContactNumber } = req.body;

  const [result] = await db.execute(
    `UPDATE Suppliers SET
      SupplierName = COALESCE(?, SupplierName),
      ContactNumber = COALESCE(?, ContactNumber)
    WHERE SupplierID = ?`,
    [
      SupplierName ?? null,
      ContactNumber ?? null,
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
});

// 4. Delete Supplier
app.delete("/suppliers/:id", async (req, res) => {
  const [result] = await db.execute(
    "DELETE FROM Suppliers WHERE SupplierID = ?",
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
});


// =====================================
// SALES APIs
// =====================================

// 1. Record a Sale
app.post("/sales", async (req, res) => {
  const { ProductID, QuantitySold, SaleDate } = req.body;

  const [result] = await db.execute(
    "INSERT INTO Sales (ProductID, QuantitySold, SaleDate) VALUES (?, ?, ?)",
    [ProductID, QuantitySold, SaleDate]
  );

  res.status(201).json({
    message: "Sale recorded successfully",
    SaleID: result.insertId
  });
});

// 2. Get All Sales
app.get("/sales", async (req, res) => {
  const [result] = await db.execute(
    "SELECT * FROM Sales"
  );

  res.json(result);
});

// 3. Get Sales By Product ID
app.get("/sales/product/:id", async (req, res) => {
  const [result] = await db.execute(
    "SELECT * FROM Sales WHERE ProductID = ?",
    [req.params.id]
  );

  res.json(result);
});


// =====================================
// DATABASE MODIFICATIONS
// =====================================

// 1. Add Category Column
app.post("/products/add-category", async (req, res) => {
  await db.execute(
    "ALTER TABLE Products ADD COLUMN Category VARCHAR(100)"
  );

  res.json({
    message: "Category column added successfully"
  });
});

// 2. Remove Category Column
app.delete("/products/remove-category", async (req, res) => {
  await db.execute(
    "ALTER TABLE Products DROP COLUMN Category"
  );

  res.json({
    message: "Category column removed successfully"
  });
});

// 3. Change ContactNumber to VARCHAR(15)
app.put("/suppliers/change-contact-type", async (req, res) => {
  await db.execute(
    "ALTER TABLE Suppliers MODIFY ContactNumber VARCHAR(15)"
  );

  res.json({
    message: "ContactNumber changed successfully"
  });
});

// 4. Make ProductName NOT NULL
app.put("/products/require-name", async (req, res) => {
  await db.execute(
    "ALTER TABLE Products MODIFY ProductName TEXT NOT NULL"
  );

  res.json({
    message: "ProductName is now NOT NULL"
  });
});


// =====================================
// INSERT ASSIGNMENT DATA
// =====================================

app.post("/insert-assignment-data", async (req, res) => {

  const [supplier] = await db.execute(
    "INSERT INTO Suppliers (SupplierName, ContactNumber) VALUES (?, ?)",
    ["FreshFoods", "01001234567"]
  );

  const supplierID = supplier.insertId;

  const products = [
    ["Milk", 15.00, 50, supplierID],
    ["Bread", 10.00, 30, supplierID],
    ["Eggs", 20.00, 40, supplierID]
  ];

  for (const product of products) {
    await db.execute(
      "INSERT INTO Products (ProductName, Price, StockQuantity, SupplierID) VALUES (?, ?, ?, ?)",
      product
    );
  }

  const [milk] = await db.execute(
    "SELECT ProductID FROM Products WHERE ProductName = ? AND SupplierID = ?",
    ["Milk", supplierID]
  );

  await db.execute(
    "INSERT INTO Sales (ProductID, QuantitySold, SaleDate) VALUES (?, ?, ?)",
    [milk[0].ProductID, 2, "2025-05-20"]
  );

  res.status(201).json({
    message: "Assignment data inserted successfully"
  });

});


// =====================================
// UPDATE BREAD PRICE
// =====================================

app.put("/products/update-bread-price", async (req, res) => {

  const [result] = await db.execute(
    "UPDATE Products SET Price = ? WHERE ProductName = ?",
    [25.00, "Bread"]
  );

  res.json({
    message: "Bread price updated successfully",
    affectedRows: result.affectedRows
  });

});


// =====================================
// DELETE EGGS
// =====================================

app.delete("/products/delete-eggs", async (req, res) => {

  const [result] = await db.execute(
    "DELETE FROM Products WHERE ProductName = ?",
    ["Eggs"]
  );

  res.json({
    message: "Eggs deleted successfully",
    affectedRows: result.affectedRows
  });

});


// =====================================
// REPORTING APIs
// =====================================

// 1. Total Quantity Sold For Each Product
app.get("/reports/total-sold", async (req, res) => {

  const [result] = await db.execute(`
    SELECT
      Products.ProductName,
      COALESCE(SUM(Sales.QuantitySold), 0) AS TotalSold
    FROM Products
    LEFT JOIN Sales
    ON Products.ProductID = Sales.ProductID
    GROUP BY Products.ProductID, Products.ProductName
  `);

  res.json(result);

});

// 2. Product With Highest Stock
app.get("/reports/highest-stock", async (req, res) => {

  const [result] = await db.execute(`
    SELECT * FROM Products
    ORDER BY StockQuantity DESC
    LIMIT 1
  `);

  res.json(result);

});

// 3. Suppliers Whose Names Start With F
app.get("/reports/suppliers-start-f", async (req, res) => {

  const [result] = await db.execute(`
    SELECT * FROM Suppliers
    WHERE SupplierName LIKE 'F%'
  `);

  res.json(result);

});

// 4. Products Never Sold
app.get("/reports/never-sold", async (req, res) => {

  const [result] = await db.execute(`
    SELECT Products.*
    FROM Products
    LEFT JOIN Sales
    ON Products.ProductID = Sales.ProductID
    WHERE Sales.SaleID IS NULL
  `);

  res.json(result);

});

// 5. All Sales With Product Name
app.get("/reports/sales-details", async (req, res) => {

  const [result] = await db.execute(`
    SELECT
      Products.ProductName,
      Sales.QuantitySold,
      Sales.SaleDate
    FROM Sales
    INNER JOIN Products
    ON Sales.ProductID = Products.ProductID
  `);

  res.json(result);

});


// =====================================
// START SERVER
// =====================================

app.listen(3000, () => {
  console.log("Server is running on port 3000");
});
