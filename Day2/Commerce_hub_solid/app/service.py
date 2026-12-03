from decimal import Decimal, ROUND_HALF_UP

from app.models import OrderItem, OrderRequest, OrderResponse
from app.repository import OrderRepository


class OrderService:
    def __init__(self, order_repository: OrderRepository) -> None:
        self._order_repository = order_repository

    def calculate_total(self, items: list[OrderItem]) -> float:
        total = sum(
            (
                Decimal(str(item.unit_price)) * item.quantity
                for item in items
            ),
            start=Decimal("0"),
        ).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
        return float(total)

    def create_order(self, order_request: OrderRequest) -> OrderResponse:
        order = OrderResponse(
            order_id=0,
            customer_name=order_request.customer_name,
            items=order_request.items,
            total=self.calculate_total(order_request.items),
        )
        return self._order_repository.save(order)

    def list_orders(self) -> list[OrderResponse]:
        return self._order_repository.list_all()
