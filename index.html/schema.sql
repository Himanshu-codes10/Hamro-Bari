-- Hamro Bari MySQL Relational Schema
-- Supports Role-Based Access Control (Admin, Staff, Customer) and Comprehensive Audit Logs

CREATE DATABASE IF NOT EXISTS hamro_bari_db;
USE hamro_bari_db;

-- 1. Customers Table (Role defaults to 'customer')
CREATE TABLE IF NOT EXISTS customers (
    customer_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    phone VARCHAR(15),
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) DEFAULT 'customer', -- Role-based access control
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 2. Admins & Staff Table (Role supports 'admin' and 'staff')
CREATE TABLE IF NOT EXISTS admins (
    admin_id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'staff', -- Role-based access control ('admin' or 'staff')
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 3. Products Table (Inventory & Items)
CREATE TABLE IF NOT EXISTS products (
    product_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    category VARCHAR(100) NOT NULL,
    description TEXT,
    price DECIMAL(10, 2) NOT NULL,
    stock_quantity INT NOT NULL,
    image_url TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 4. Orders Table
CREATE TABLE IF NOT EXISTS orders (
    order_id INT AUTO_INCREMENT PRIMARY KEY,
    customer_id INT NOT NULL,
    order_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    total_amount DECIMAL(10, 2) NOT NULL,
    status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'processing', 'completed', 'cancelled'
    FOREIGN KEY (customer_id) REFERENCES customers(customer_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 5. Order Details Table
CREATE TABLE IF NOT EXISTS order_details (
    detail_id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    product_id INT NOT NULL,
    quantity INT NOT NULL,
    unit_price DECIMAL(10, 2) NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(order_id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(product_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 6. Audit Logs Table (Tracks administrative and system actions for accountability)
CREATE TABLE IF NOT EXISTS audit_logs (
    log_id INT AUTO_INCREMENT PRIMARY KEY,
    user_type VARCHAR(20) NOT NULL, -- 'customer', 'admin', 'staff', 'system'
    user_id INT, -- Refers to customer_id or admin_id
    username VARCHAR(100) NOT NULL, -- Action taker's identity
    action VARCHAR(255) NOT NULL, -- Action performed (e.g., 'created_product', 'updated_order_status')
    details TEXT, -- Additional contextual details in JSON or text
    ip_address VARCHAR(45) DEFAULT NULL,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Seed initial records for testing
-- Admin credentials (Default password for testing: admin123 -> $2a$10$R9hK5pWTYf36A8Nn91p1Iun1ZNoz89p7C0Xp.A8z87k2g5T57c/G6)
INSERT INTO admins (username, password_hash, role) VALUES 
('admin', '$2a$10$R9hK5pWTYf36A8Nn91p1Iun1ZNoz89p7C0Xp.A8z87k2g5T57c/G6', 'admin'),
('staff', '$2a$10$R9hK5pWTYf36A8Nn91p1Iun1ZNoz89p7C0Xp.A8z87k2g5T57c/G6', 'staff')
ON DUPLICATE KEY UPDATE username=username;
