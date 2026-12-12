
"""
Учебный сервер ASTRO.
Лабораторная работа №8: взаимодействие клиента и сервера.

Запуск:
python server.py

Адрес сайта:
http://127.0.0.1:8000
"""

from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json


class AstroHandler(SimpleHTTPRequestHandler):

    # Отправка JSON-ответа клиенту
    def send_json(self, status_code, payload):
        body = json.dumps(
            payload,
            ensure_ascii=False
        ).encode("utf-8")

        self.send_response(status_code)
        self.send_header(
            "Content-Type",
            "application/json; charset=utf-8"
        )
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    # GET-запрос: проверка состояния сервера
    def do_GET(self):
        if self.path == "/api/status":
            self.send_json(200, {
                "status": "ok",
                "message": "Сервер ASTRO работает."
            })
            return

        # Все остальные GET-запросы обрабатываются
        # как запросы HTML, CSS, JS и изображений
        super().do_GET()

    # POST-запрос: получение регистрационных данных
    def do_POST(self):
        if self.path != "/api/register":
            self.send_json(404, {
                "error": "Маршрут не найден."
            })
            return

        # Чтение и разбор JSON
        try:
            length = int(
                self.headers.get("Content-Length", "0")
            )

            data = json.loads(
                self.rfile.read(length).decode("utf-8")
            )

        except (ValueError, json.JSONDecodeError):
            self.send_json(400, {
                "error": "Некорректный JSON."
            })
            return

        # Получение и очистка данных
        name = str(data.get("name", "")).strip()
        email = str(data.get("email", "")).strip()

        # Проверка обязательных полей на сервере
        if not name or not email:
            self.send_json(400, {
                "error": "Имя и email обязательны."
            })
            return

        # Вывод полученных данных в консоль сервера
        print(
            f"Получена регистрация: "
            f"имя={name!r}, email={email!r}"
        )

        # Ответ клиенту со статусом 201 Created
        self.send_json(201, {
            "status": "created",
            "message": f"Спасибо, {name}! Сервер получил ваши данные.",
            "received": {
                "name": name,
                "email": email
            }
        })


if __name__ == "__main__":
    address = ("127.0.0.1", 8000)

    server = ThreadingHTTPServer(
        address,
        AstroHandler
    )

    print("ASTRO запущен: http://127.0.0.1:8000")

    try:
        server.serve_forever()

    except KeyboardInterrupt:
        print("\nСервер остановлен.")
        server.server_close()
