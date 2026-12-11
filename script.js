// ============================================
// 1. МОБИЛЬНОЕ МЕНЮ (гамбургер)
// ============================================
const hamburger = document.getElementById('hamburger');
const menuList = document.getElementById('menu-list');

if (hamburger && menuList) {
    hamburger.addEventListener('click', function () {
        hamburger.classList.toggle('active');
        menuList.classList.toggle('active');
    });

    // Закрываем меню при клике на ссылку
    const menuLinks = menuList.querySelectorAll('.menu-item');
    menuLinks.forEach(function (link) {
        link.addEventListener('click', function () {
            hamburger.classList.remove('active');
            menuList.classList.remove('active');
        });
    });
}

// ============================================
// 2. ПЛАВНАЯ ПРОКРУТКА К ЯКОРЯМ
// ============================================
const anchorLinks = document.querySelectorAll('a[href^="#"]');

anchorLinks.forEach(function (link) {
    link.addEventListener('click', function (event) {
        const targetId = link.getAttribute('href');

        // Пропускаем просто "#"
        if (targetId === '#') return;

        const targetElement = document.querySelector(targetId);

        if (targetElement) {
            event.preventDefault();
            targetElement.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// ============================================
// 3. ВАЛИДАЦИЯ ФОРМЫ ОБРАТНОЙ СВЯЗИ
// ============================================
const feedbackForms = document.querySelectorAll('.feedback-form');

feedbackForms.forEach(function (form) {
    form.addEventListener('submit', function (event) {
        event.preventDefault(); // не отправляем на сервер

        const nameInput = form.querySelector('input[type="text"]');
        const emailInput = form.querySelector('input[type="email"]');

        const name = nameInput ? nameInput.value.trim() : '';
        const email = emailInput ? emailInput.value.trim() : '';

        // Простая проверка
        if (name === '') {
            alert('Пожалуйста, введите имя.');
            return;
        }

        // Проверка email через регулярное выражение
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailPattern.test(email)) {
            alert('Пожалуйста, введите корректный email.');
            return;
        }

        alert('Спасибо, ' + name + '! Ваше сообщение отправлено.');
        form.reset();
    });
});

// ============================================
// 4. АНИМАЦИЯ ПОЯВЛЕНИЯ СЕКЦИЙ ПРИ СКРОЛЛЕ
// ============================================
if (typeof anime !== 'undefined') {
    // Начальное состояние — элементы невидимы
    const sectionsToAnimate = document.querySelectorAll(
        '.biography-section, .chronology-section, .reforms-section, .table-section, .media-section'
    );

    sectionsToAnimate.forEach(function (section) {
        section.style.opacity = '0';
        section.style.transform = 'translateY(40px)';
    });

    // Наблюдатель за появлением в области видимости
    const observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (entry.isIntersecting) {
                anime({
                    targets: entry.target,
                    opacity: [0, 1],
                    translateY: [40, 0],
                    duration: 800,
                    easing: 'easeOutQuad'
                });
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.15 });

    sectionsToAnimate.forEach(function (section) {
        observer.observe(section);
    });
}
// ============================================
// 5. РАБОТА С API — ПОГОДА ВО ВЛАДИМИРЕ
// ============================================
const weatherBtn = document.getElementById('weather-btn');
const weatherBlock = document.getElementById('weather-block');
let isWeatherLoaded = false; // Флаг: загружали ли мы уже данные

if (weatherBtn && weatherBlock) {
    weatherBtn.addEventListener('click', function () {
        // Проверяем, есть ли сейчас класс show
        const isOpen = weatherBlock.classList.contains('show');

        if (isOpen) {
            // Если открыто — закрываем
            weatherBlock.classList.remove('show');
            weatherBtn.textContent = 'Узнать погоду';
        } else {
            // Если закрыто — открываем
            weatherBlock.classList.add('show');
            weatherBtn.textContent = 'Скрыть погоду';
            
            // Загружаем данные только 1 раз
            if (!isWeatherLoaded) {
                loadWeather();
            }
        }
    });
}

function loadWeather() {
    weatherBlock.innerHTML = '<p>Загрузка погоды...</p>';

    const url = 'https://api.open-meteo.com/v1/forecast?latitude=56.13&longitude=40.40&current_weather=true';

    fetch(url)
        .then(function (response) {
            return response.json();
        })
        .then(function (data) {
            const weather = data.current_weather;

            if (!weather) {
                weatherBlock.innerHTML = '<p>Не удалось получить данные о погоде.</p>';
                return;
            }

            const weatherDescriptions = {
                0: 'Ясно ☀️', 1: 'Преимущественно ясно 🌤️', 2: 'Переменная облачность ⛅',
                3: 'Пасмурно ☁️', 45: 'Туман 🌫️', 48: 'Изморозь 🌫️',
                51: 'Лёгкая морось 🌦️', 61: 'Дождь 🌧️', 63: 'Умеренный дождь 🌧️',
                65: 'Сильный дождь 🌧️', 71: 'Снегопад 🌨️', 73: 'Умеренный снегопад 🌨️',
                75: 'Сильный снегопад ❄️', 80: 'Ливень 🌧️', 95: 'Гроза ⛈️'
            };

            const description = weatherDescriptions[weather.weathercode] || 'Погода неизвестна';

            weatherBlock.innerHTML =
                '<p><strong>Сейчас во Владимире:</strong> ' + description + '</p>' +
                '<p><strong>Температура:</strong> ' + weather.temperature + ' °C</p>' +
                '<p><strong>Скорость ветра:</strong> ' + weather.windspeed + ' км/ч</p>';
            
            isWeatherLoaded = true;
        })
        .catch(function (error) {
            weatherBlock.innerHTML = '<p>Ошибка загрузки погоды.</p>';
            console.log('Ошибка API:', error);
        });
    }

// ============================================
// 6. ПОЛНОЭКРАННЫЙ ПРОСМОТР КАРТИНОК (ЛАЙТБОКС)
// ============================================
const galleryLinks = document.querySelectorAll('.gallery-link');
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightbox-img');
const closeLightbox = document.querySelector('.close-lightbox');

// Открываем картинку
if (galleryLinks.length > 0 && lightbox) {
    galleryLinks.forEach(function(link) {
        link.addEventListener('click', function(event) {
            event.preventDefault(); 
            const imgSrc = link.getAttribute('href'); 
            lightboxImg.src = imgSrc;
            lightbox.classList.add('show-lightbox');
        });
    });

    // Закрываем по крестику
    if (closeLightbox) {
        closeLightbox.addEventListener('click', function() {
            lightbox.classList.remove('show-lightbox');
        });
    }

    // Закрываем при клике на темный фон
    lightbox.addEventListener('click', function(event) {
        // Если кликнули именно по фону, а не по картинке
        if (event.target === lightbox) {
            lightbox.classList.remove('show-lightbox');
        }
    });

    // ДОПОЛНИТЕЛЬНО: Закрываем при нажатии на клавишу Esc
    document.addEventListener('keydown', function(event) {
        if (event.key === 'Escape') {
            lightbox.classList.remove('show-lightbox');
        }
    });
}


