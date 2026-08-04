import os

bind = "0.0.0.0:8000"
workers = int(os.getenv("GUNICORN_WORKERS", 3))
worker_class = "sync"
timeout = 120
keepalive = 5

accesslog = "-"
errorlog = "-"
loglevel = "info"
