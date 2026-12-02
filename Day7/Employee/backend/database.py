import mysql.connector

def get_connection():
    connection = mysql.connector.connect(
        host="localhost",
        user="employee_app",
        password="Employee@123",
        database="employee_db"
    )

    return connection
