import logging
import re

import structlog


_SAFE_ID = re.compile(r"[A-Za-z0-9_-]{1,64}\Z")
_SENSITIVE_FIELDS = {"password", "token", "api_key", "authorization", "secret"}
_configured = False


def safe_device_id(device_id: str) -> str:
    if _SAFE_ID.fullmatch(device_id):
        return device_id
    return "[redacted]"


def redact_sensitive_fields(logger, method_name, event_dict):
    for key in tuple(event_dict):
        if key.casefold() in _SENSITIVE_FIELDS:
            event_dict[key] = "***"
    return event_dict


def configure_logging() -> None:
    global _configured
    if _configured:
        return

    timestamper = structlog.processors.TimeStamper(fmt="iso", utc=True)
    structlog.configure(
        processors=[
            structlog.contextvars.merge_contextvars,
            structlog.processors.add_log_level,
            timestamper,
            redact_sensitive_fields,
            structlog.stdlib.ProcessorFormatter.wrap_for_formatter,
        ],
        logger_factory=structlog.stdlib.LoggerFactory(),
        wrapper_class=structlog.stdlib.BoundLogger,
        cache_logger_on_first_use=True,
    )

    logger = logging.getLogger("netpulse")
    logger.setLevel(logging.INFO)
    logger.propagate = False
    if not any(getattr(handler, "_netpulse_json", False) for handler in logger.handlers):
        handler = logging.StreamHandler()
        handler._netpulse_json = True
        handler.setFormatter(
            structlog.stdlib.ProcessorFormatter(
                foreign_pre_chain=[
                    structlog.contextvars.merge_contextvars,
                    structlog.processors.add_log_level,
                    timestamper,
                    redact_sensitive_fields,
                ],
                processors=[
                    structlog.stdlib.ProcessorFormatter.remove_processors_meta,
                    structlog.processors.JSONRenderer(),
                ],
            )
        )
        logger.addHandler(handler)
    _configured = True