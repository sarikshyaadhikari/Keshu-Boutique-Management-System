-- Keshu Boutique - Iteration 1 MySQL schema (matches models.py)
-- Run:  mysql -u root -p < schema.sql
CREATE DATABASE IF NOT EXISTS keshu_boutique CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE keshu_boutique;

CREATE TABLE category (
    id   INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE
) ENGINE=InnoDB;

CREATE TABLE supplier (
    id             INT AUTO_INCREMENT PRIMARY KEY,
    name           VARCHAR(150) NOT NULL,
    contact_person VARCHAR(100) NOT NULL DEFAULT '',
    phone          VARCHAR(30)  NOT NULL DEFAULT '',
    email          VARCHAR(254) NOT NULL DEFAULT '',
    address        VARCHAR(255) NOT NULL DEFAULT ''
) ENGINE=InnoDB;

CREATE TABLE size (
    id   INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(20) NOT NULL UNIQUE
) ENGINE=InnoDB;

CREATE TABLE colour (
    id   INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE
) ENGINE=InnoDB;

CREATE TABLE product (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(150)  NOT NULL,
    description TEXT          NOT NULL,
    price       DECIMAL(10,2) NOT NULL CHECK (price >= 0),
    image       VARCHAR(255)  NULL,
    category_id INT NOT NULL,
    supplier_id INT NULL,
    created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_product_category FOREIGN KEY (category_id) REFERENCES category(id) ON DELETE RESTRICT,
    CONSTRAINT fk_product_supplier FOREIGN KEY (supplier_id) REFERENCES supplier(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE product_variant (
    id         INT AUTO_INCREMENT PRIMARY KEY,
    product_id INT NOT NULL,
    size_id    INT NOT NULL,
    colour_id  INT NOT NULL,
    sku        VARCHAR(50) NOT NULL UNIQUE,
    CONSTRAINT uniq_product_size_colour UNIQUE (product_id, size_id, colour_id),
    CONSTRAINT fk_variant_product FOREIGN KEY (product_id) REFERENCES product(id) ON DELETE CASCADE,
    CONSTRAINT fk_variant_size    FOREIGN KEY (size_id)    REFERENCES size(id)    ON DELETE RESTRICT,
    CONSTRAINT fk_variant_colour  FOREIGN KEY (colour_id)  REFERENCES colour(id)  ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE inventory (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    variant_id    INT NOT NULL UNIQUE,   -- UNIQUE makes it 1:1 with product_variant
    quantity      INT UNSIGNED NOT NULL DEFAULT 0,
    reorder_level INT UNSIGNED NOT NULL DEFAULT 5,
    updated_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_inventory_variant FOREIGN KEY (variant_id) REFERENCES product_variant(id) ON DELETE CASCADE
) ENGINE=InnoDB;
