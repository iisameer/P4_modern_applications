import logging

# Logging configuration
logging.basicConfig(
    filename="app.log",
    filemode="a",
    level=logging.DEBUG,
    format="%(asctime)s - %(levelname)s - %(message)s",
    datefmt="%Y-%m-%d %H:%M:%S"
)

logger = logging.getLogger(__name__)

balance = 10000

def withdraw(amount):

    global balance

    logger.info(f"Withdrawal requested: Rs.{amount}")

    logger.debug(f"Current balance: Rs.{balance}")

    if amount <= 0:
        logger.warning("Invalid withdrawal amount")
        return

    if amount > balance:
        logger.warning("Insufficient account balance")
        return

    try:
        balance = balance - amount

        logger.info(f"Withdrawal successful: Rs.{amount}")
        logger.debug(f"Remaining balance: Rs.{balance}")

    except Exception:
        logger.exception("Transaction failed")


# Simulate database failure
def connect_database():

    try:
        raise ConnectionError("Database connection failed")

    except ConnectionError:
        logger.exception("Unable to connect to database")


# Simulate server failure
def check_server():

    server_running = False

    if not server_running:
        logger.critical("Banking server is unavailable")


# Application execution

logger.info("Banking application started")

withdraw(5000)
withdraw(15000)
withdraw(-100)

connect_database()
check_server()

logger.info("Banking application stopped")

print("Execution completed. Please check app.log file.")