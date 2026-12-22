-- Question 14: Create MySQL User
CREATE USER 'store_manager'@'localhost'
IDENTIFIED BY 'Store123456';

-- Grant SELECT, INSERT and UPDATE permissions
GRANT SELECT, INSERT, UPDATE
ON StoreDB.*
TO 'store_manager'@'localhost';


-- Question 15: Revoke UPDATE permission
REVOKE UPDATE
ON StoreDB.*
FROM 'store_manager'@'localhost';


-- Question 16: Grant DELETE permission only on Sales table
GRANT DELETE
ON StoreDB.Sales
TO 'store_manager'@'localhost';
