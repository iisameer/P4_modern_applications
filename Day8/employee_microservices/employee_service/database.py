
import mysql.connector

def get_db_connection():

    connection = mysql.connector.connect(
        host="localhost",
        user="employee_user",
        password="Employee@123",
        database="employee_db"
    )

    return connection
