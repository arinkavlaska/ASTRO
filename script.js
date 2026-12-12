
// ==========================================================
// ASTRO — JAVASCRIPT
// ==========================================================


// ОБЩИЕ ПЕРЕМЕННЫЕ И ЭЛЕМЕНТЫ СТРАНИЦЫ

const pages = document.querySelectorAll(".page");
const routeLinks = document.querySelectorAll("[data-route]");
const navLinks = document.querySelectorAll(".nav-links a");
const menuToggle = document.querySelector(".menu-toggle");
const navMenu = document.querySelector(".nav-links");


// ==========================================================
// БЛОК 1. ПЕРЕКЛЮЧЕНИЕ МЕЖДУ СТРАНИЦАМИ
// ==========================================================

function showRoute(route) {
    const validRoute = ["home", "research", "register"].includes(route)
        ? route
        : "home";

    pages.forEach(page => {
        page.classList.toggle("active", page.id === validRoute);
    });

    navLinks.forEach(link => {
        link.classList.toggle("active", link.dataset.route === validRoute);
    });

    // Изменение заголовка вкладки браузера
    document.title = validRoute === "home"
        ? "ASTRO — За пределами известного"
        : validRoute === "research"
            ? "Объекты и исследования — ASTRO"
            : "Регистрация — ASTRO";

    // Возврат к началу страницы
    window.scrollTo({ top: 0, behavior: "smooth" });

    // Закрытие мобильного меню после перехода
    if (navMenu && menuToggle) {
        navMenu.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
    }
}


// ==========================================================
// БЛОК 2. ОПРЕДЕЛЕНИЕ СТРАНИЦЫ ПО URL
// ==========================================================

function routeFromHash() {
    return window.location.hash.replace("#", "") || "home";
}


// ==========================================================
// БЛОК 3. ОБРАБОТКА ПЕРЕХОДОВ ПО ССЫЛКАМ
// ==========================================================

routeLinks.forEach(link => {
    link.addEventListener("click", event => {
        const route = link.dataset.route;

        if (route) {
            event.preventDefault();
            window.location.hash = route;
            showRoute(route);
        }
    });
});


// ==========================================================
// БЛОК 4. ОБРАБОТКА ИЗМЕНЕНИЯ АДРЕСА
// ==========================================================

window.addEventListener("hashchange", () => {
    showRoute(routeFromHash());
});


// ==========================================================
// БЛОК 5. МОБИЛЬНОЕ МЕНЮ
// ==========================================================

if (menuToggle && navMenu) {
    menuToggle.addEventListener("click", () => {
        const isOpen = navMenu.classList.toggle("open");
        menuToggle.setAttribute("aria-expanded", String(isOpen));
    });
}


// ==========================================================
// БЛОК 6. КНОПКИ «ПОДРОБНЕЕ» И «УЗНАТЬ БОЛЬШЕ»
// ==========================================================

document.querySelectorAll(".detail-button").forEach(button => {
    button.addEventListener("click", () => {
        const oldText = button.textContent;

        button.textContent = "Сигнал принят";
        button.style.borderColor = "var(--cyan)";
        button.style.color = "var(--cyan)";

        setTimeout(() => {
            button.textContent = oldText;
            button.style.borderColor = "";
            button.style.color = "";
        }, 1500);
    });
});


// ==========================================================
// БЛОК 7. ПОЛУЧЕНИЕ ЭЛЕМЕНТОВ ФОРМЫ
// ==========================================================

const form = document.getElementById("registerForm");
const status = document.getElementById("formStatus");


// ==========================================================
// БЛОК 8. GET-ЗАПРОС — ПРОВЕРКА РАБОТЫ СЕРВЕРА
// ==========================================================

async function checkServer() {
    try {
        const response = await fetch("/api/status");

        if (!response.ok) {
            throw new Error(`Ошибка сервера: ${response.status}`);
        }

        const data = await response.json();

        console.log("Ответ GET /api/status:", data);

    } catch (error) {
        console.error("Не удалось проверить сервер:", error);
    }
}

checkServer();


// ==========================================================
// БЛОК 9. ПРОВЕРКА ФОРМЫ И POST-ОТПРАВКА ДАННЫХ
// ==========================================================

if (form && status) {
    form.addEventListener("submit", async event => {
        event.preventDefault();

        const fields = [...form.querySelectorAll(".field")];

        const name = document.getElementById("name");
        const email = document.getElementById("email");
        const password = document.getElementById("password");
        const confirmation = document.getElementById("passwordConfirm");

        let valid = true;

        // Сброс предыдущих ошибок
        fields.forEach(field => field.classList.remove("invalid"));
        status.classList.remove("success", "error");

        // Проверка имени
        if (!name.value.trim()) {
            name.closest(".field").classList.add("invalid");
            valid = false;
        }

        // Проверка электронной почты
        if (!email.validity.valid || !email.value.trim()) {
            email.closest(".field").classList.add("invalid");
            valid = false;
        }

        // Проверка длины пароля
        if (password.value.length < 6) {
            password.closest(".field").classList.add("invalid");
            valid = false;
        }

        // Проверка совпадения паролей
        if (!confirmation.value || confirmation.value !== password.value) {
            confirmation.closest(".field").classList.add("invalid");
            valid = false;
        }

        // Если есть ошибки, отправка не выполняется
        if (!valid) {
            return;
        }

        // Данные, которые будут переданы серверу
        // Пароль не отправляется и не сохраняется
        const registrationData = {
            name: name.value.trim(),
            email: email.value.trim()
        };

        status.textContent = "Отправка данных на сервер...";
        status.classList.add("success");

        try {
            // POST-запрос с JSON
            const response = await fetch("/api/register", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(registrationData)
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || `Ошибка сервера: ${response.status}`);
            }

            console.log("Ответ сервера:", result);

            // Вывод сообщения, полученного от сервера
            status.textContent = result.message || "Данные успешно получены сервером.";
            status.classList.remove("error");
            status.classList.add("success");

            // Очистка формы после успешной отправки
            form.reset();

        } catch (error) {
            console.error("Ошибка отправки:", error);

            status.textContent = "Не удалось связаться с сервером. Проверьте, запущен ли server.py.";
            status.classList.remove("success");
            status.classList.add("error");
        }
    });


    // ======================================================
    // БЛОК 10. СБРОС ОШИБОК ПРИ ИЗМЕНЕНИИ ПОЛЕЙ
    // ======================================================

    form.querySelectorAll("input").forEach(input => {
        input.addEventListener("input", () => {
            input.closest(".field").classList.remove("invalid");
            status.classList.remove("success", "error");
        });
    });
}


// ==========================================================
// БЛОК 11. ПЕРВОНАЧАЛЬНАЯ ЗАГРУЗКА
// ==========================================================

showRoute(routeFromHash());
