-- -- Create a SQL script or secure administrative endpoint to create a MySQL user named store_manager and grant the
-- following permissions on all tables:


CREATE USER IF NOT EXISTS 'store_manager'@'localhost'
IDENTIFIED BY 'password123';

GRANT SELECT, INSERT, UPDATE
ON store_db.*
TO 'store_manager'@'localhost';



-- Revoke the UPDATE permission from “store_manager”.

REVOKE UPDATE ON store_db.* FROM 'store_manager'@'localhost';



--  Grant DELETE permission to “store_manager” only on the Sales table.

GRANT DELETE ON store_db.Sales TO 'store_manager'@'localhost';