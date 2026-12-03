CREATE DATABASE IF NOT EXISTS employee_management;
USE employee_management;

CREATE TABLE IF NOT EXISTS employees (
    id INT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    age INT NOT NULL,
    salary DECIMAL(10, 2) NOT NULL,
    designation VARCHAR(100) NOT NULL
);

INSERT INTO employees (id, name, age, salary, designation) VALUES
    (1, 'Aarav Sharma', 28, 55000.00, 'Software Engineer'),
    (2, 'Maya Patel', 32, 68000.00, 'Project Manager'),
    (3, 'Daniel Kim', 26, 48000.00, 'UI Designer'),
    (4, 'Sara Johnson', 35, 72000.00, 'Data Analyst'),
    (5, 'Omar Ali', 30, 61000.00, 'Backend Developer'),
    (6, 'Priya Nair', 27, 53000.00, 'Frontend Developer'),
    (7, 'Lucas Brown', 40, 85000.00, 'Engineering Manager'),
    (8, 'Aisha Khan', 29, 59000.00, 'QA Engineer'),
    (9, 'Emily Chen', 31, 64000.00, 'DevOps Engineer'),
    (10, 'Noah Wilson', 24, 45000.00, 'Support Specialist');
