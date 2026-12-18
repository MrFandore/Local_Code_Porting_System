FROM python:3.12-slim-bookworm
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1 PORTKIT_BIND=0.0.0.0
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends nodejs && rm -rf /var/lib/apt/lists/*
COPY portkit ./portkit
USER 10001:10001
EXPOSE 8765
HEALTHCHECK --interval=15s --timeout=4s --start-period=5s CMD ["python","-c","import urllib.request; urllib.request.urlopen('http://127.0.0.1:8765/',timeout=3)"]
ENTRYPOINT ["python","-m","portkit"]
CMD ["serve","--external-checks"]
