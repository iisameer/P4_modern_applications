from app.models import OrderItem, OrderRequest
from app.repository import InMemoryOrderRepository
from app.service import OrderService


def make_service() -> OrderService:
    return OrderService(InMemoryOrderRepository())


def test_calculate_total_for_multiple_items() -> None:
    service = make_service()
    items = [
        OrderItem(name="Notebook", quantity=2, unit_price=50),
        OrderItem(name="Pen", quantity=1, unit_price=20),
    ]

    assert service.calculate_total(items) == 120.0


def test_created_order_can_be_listed() -> None:
    service = make_service()
    order_request = OrderRequest(
        customer_name="Anu",
        items=[
            OrderItem(name="Notebook", quantity=2, unit_price=50),
            OrderItem(name="Pen", quantity=1, unit_price=20),
        ],
    )

    saved_order = service.create_order(order_request)

    assert saved_order.order_id == 1
    assert service.list_orders() == [saved_order]
