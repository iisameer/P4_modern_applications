from decimal import Decimal, ROUND_HALF_UP

from app.models import OrderRequest, OrderResponse
from app.repository import OrderRepository


class OrderService:
    def __init__(self, order_repository: OrderRepository) -> None:
        self._order_repository = order_repository

    def create_order(self, order_request: OrderRequest) -> OrderResponse:
        total = sum(
            (
                Decimal(str(item.unit_price)) * item.quantity
                for item in order_request.items
            ),
            start=Decimal("0"),
        ).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)

        order = OrderResponse(
            order_id=0,
            customer_name=order_request.customer_name,
            items=order_request.items,
            total=float(total),
        )
        return self._order_repository.save(order)

    def list_orders(self) -> list[OrderResponse]:
        return self._order_repository.list_all()
