-- Create MySQL Database
CREATE DATABASE IF NOT EXISTS data_collection;
USE data_collection;

-- Create people table
CREATE TABLE IF NOT EXISTS people (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    age INT NOT NULL,
    sex ENUM('Male', 'Female', 'Other') NOT NULL,
    email VARCHAR(150) NOT NULL,
    phone VARCHAR(10) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert sample records
INSERT INTO people (name, age, sex, email, phone) VALUES
('Alice Smith', 28, 'Female', 'alice.smith@example.com', '9876543210'),
('Bob Johnson', 34, 'Male', 'bob.johnson@example.com', '9123456789'),
('Carol Williams', 22, 'Other', 'carol.w@example.com', '9988776655');
