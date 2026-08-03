// ==UserScript==
// @name         Яндекс.Диск — Дезинфектор Умных Папок
// @namespace    http://tampermonkey.net
// @version      1.3
// @description  Автоматическое порционное удаление медиа-архива Яндекса с выводом анекдотов про местный бэкенд
// @author       Юзер, у которого зла не хватает
// @match        https://*.yandex.ru/*
// @match        https://yandex.ru*
// @grant        none
// ==/UserScript==

(function() {
    'use strict';

    // База отборного фольклора про архитекторов Яндекса
    const jokes = [
        "Сколько программистов Яндекса нужно, чтобы вкрутить лампочку? Ни одного, это проблема на бэкенде, она сама отвалится через 30 дней.",
        "Бэкендер Яндекса удалил файлы, почистил корзину, но место не освобобилось. Пришлось покупать подписку на собственную квартиру.",
        "В отдел разработки Яндекс.360 на работу принимают только по объявлению на заборе. Иначе объяснить логику кэширования невозможно.",
        "Разработчики Яндекса написали идеальный бесконечный скролл: фотографии уходят в бесконечность, память браузера — в бесконечность, квота — в бесконечность.",
        "В техподдержке Яндекса робот заменяет человека. Разницы никто не заметил, шаблоны отписок одинаково свинские.",
        "Интерфейс Диска проектировали извращенцы: чтобы удалить фото, сначала поклонись первой фотке, поймай исчезающую галочку и помолись, чтобы сервер не выдал 503.",
        "Яндекс.Диск — единственное облако, в котором 0 байт физических файлов весят 10.2 гигабайта кэша на бэкенде.",
        "Junior-разработчик Яндекса спросил у синьора, как сбросить зависший кэш квоты. Синьор ответил: «Отправь юзеру письмо, чтобы купил премиум, сам сбросит».",
        "Скрипты Яндекса настолько суровы, что падают в обморок от удаления более чем одной папки в секунду."
    ];

    let isRunning = false;

    // Создаем интерфейс нашего «Путч-окна» (смещено на 20% высоты экрана вниз)
    const widget = document.createElement('div');
    widget.style = "position: fixed; top: 20vh; right: 20px; z-index: 99999; width: 350px; padding: 15px; background: #1c1c1f; color: #fff; border: 2px solid #ff3333; border-radius: 8px; box-shadow: 0 4px 15px rgba(0,0,0,0.5); font-family: sans-serif; font-size: 14px;";

    widget.innerHTML = '<h4 style="margin: 0 0 10px 0; color: #ff3333; font-size: 16px;">🔥 Яндекс.Диск Путч-Удалятор</h4><button id="start-putch-btn" style="width: 100%; padding: 10px; background: #ff3333; color: #fff; border: none; border-radius: 4px; cursor: pointer; font-weight: bold;">Грохнуть этот миллион фото</button><div id="putch-status" style="margin-top: 10px; color: #aaa; font-style: italic; min-height: 60px; line-height: 1.4;">Готов к зачистке кривого бэкенда. Нажмите кнопку выше.</div>';
    document.body.appendChild(widget);

    const btn = document.getElementById('start-putch-btn');
    const statusDiv = document.getElementById('putch-status');

    // Функция смены анекдотов
    function rotateJoke() {
        if (!isRunning) return;
        const randomJoke = jokes[Math.floor(Math.random() * jokes.length)];
        statusDiv.innerHTML = '<b style="color: #ffaa00">Пока бэкенд тупит, минутка юмора:</b><br>' + randomJoke;
        setTimeout(rotateJoke, 4000);
    }

    // Главный проверенный алгоритм
    async function startPurge() {
        // Проверяем, что мы не в корзине перед запуском кликера, чтобы не сломать логику поиска фото
        if (window.location.href.includes('/trash')) {
            statusDiv.innerHTML = '<b style="color: #ff3333">Ошибка:</b> Для удаления перейдите в раздел Фото. В Корзине этот алгоритм не работает.';
            return;
        }

        isRunning = true;
        btn.disabled = true;
        btn.style.background = '#555';
        btn.innerText = '⚙️ Идет уничтожение...';
        rotateJoke();

        let iteration = 1;

        while (isRunning) {
            const firstPhoto = document.querySelector('.with-checkbox-selectable-item .lite-checkbox__control');
            if (!firstPhoto) {
                statusDiv.innerHTML = '<b style="color: #00ff00">🎉 ПОБЕДА! Все фото зачищены, бэкенд Яндекса капитулировал. Не забудь очистить Корзину!</b>';
                btn.innerText = 'Успешно завершено';
                isRunning = false;
                break;
            }

            firstPhoto.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));
            await new Promise(r => setTimeout(r, 1000));

            const monthCheckbox = document.querySelector('.grid-cluster-title__title-checkbox .lite-checkbox__control');
            if (!monthCheckbox) {
                window.scrollBy(0, 300);
                await new Promise(r => setTimeout(r, 1500));
                continue;
            }
            monthCheckbox.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));
            await new Promise(r => setTimeout(r, 1000));

            const deleteBtn = document.querySelector('.groupable-buttons__visible-button_name_delete');
            if (!deleteBtn) {
                if (firstPhoto) firstPhoto.click();
                await new Promise(r => setTimeout(r, 2000));
                continue;
            }

            deleteBtn.click();
            iteration++;
            await new Promise(r => setTimeout(r, 3000));
        }
    }

    btn.addEventListener('click', startPurge);
})();
