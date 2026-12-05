CREATE DATABASE IF NOT EXISTS gestion_usuarios
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE gestion_usuarios;

CREATE TABLE IF NOT EXISTS registro (
  id_usuario INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  apellido VARCHAR(100) NOT NULL,
  genero ENUM('m', 'f', 'o') NOT NULL,
  email VARCHAR(254) NOT NULL,
  contrasenia VARCHAR(255) NOT NULL,
  telefono VARCHAR(30) NULL
);

ALTER TABLE registro
  MODIFY nombre VARCHAR(100) NOT NULL,
  MODIFY apellido VARCHAR(100) NOT NULL,
  MODIFY email VARCHAR(254) NOT NULL,
  MODIFY contrasenia VARCHAR(255) NOT NULL,
  MODIFY telefono VARCHAR(30) NULL;

SET @email_index_exists = (
  SELECT COUNT(*)
  FROM information_schema.statistics
  WHERE table_schema = DATABASE()
    AND table_name = 'registro'
    AND index_name = 'uq_registro_email'
);
SET @email_duplicate_groups = (
  SELECT COUNT(*)
  FROM (
    SELECT email
    FROM registro
    GROUP BY email
    HAVING COUNT(*) > 1
  ) AS duplicate_emails
);
SET @email_index_sql = CASE
  WHEN @email_index_exists > 0 THEN
    'SELECT ''Email unique index already exists'' AS migration_notice'
  WHEN @email_duplicate_groups > 0 THEN
    'SELECT ''Email unique index skipped; remove duplicate emails to enable it'' AS migration_notice'
  ELSE
    'ALTER TABLE registro ADD UNIQUE KEY uq_registro_email (email)'
END;
PREPARE email_index_statement FROM @email_index_sql;
EXECUTE email_index_statement;
DEALLOCATE PREPARE email_index_statement;
