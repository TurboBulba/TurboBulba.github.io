const popup = document.querySelector('#eventPP');

if (popup) {
    document.querySelectorAll('[data-open-popup]').forEach((button) => {
        button.addEventListener('click', () => popup.showModal());
    });

    popup.querySelectorAll('[data-close-popup]').forEach((button) => {
        button.addEventListener('click', () => popup.close());
    });

    const form = popup.querySelector('form');
    const status = form.querySelector('.form-status');

    form.addEventListener('submit', (event) => {
        event.preventDefault();
        status.textContent = 'Форма заполнена. Это учебная заявка, данные не отправлены.';
        status.hidden = false;
    });

    form.addEventListener('input', () => {
        status.hidden = true;
    });
}

const booking = document.querySelector('#booking');

if (booking) {
    const prices = [1400, 1250];
    const format = new Intl.NumberFormat('ru-RU');
    const submit = booking.querySelector('button[type="submit"]');
    const status = booking.querySelector('.form-status');

    function updateBooking() {
        const selected = [...booking.querySelectorAll('input:checked')];
        let total = 0;

        for (const price of prices) {
            const count = selected
                .filter((input) => Number(input.dataset.price) === price)
                .reduce((sum, input) => sum + Number(input.dataset.qty), 0);
            const sum = count * price;

            booking.querySelector('[data-tickets="' + price + '"]').textContent =
                count + ' шт. | ' + format.format(price) + ' ₽ — ' + format.format(sum) + ' ₽';
            total += sum;
        }

        booking.querySelector('#booking-total').textContent = format.format(total) + ' ₽';
        submit.disabled = selected.length === 0;
        status.hidden = true;
    }

    booking.addEventListener('change', updateBooking);
    booking.addEventListener('submit', (event) => {
        event.preventDefault();
        status.textContent = 'Столики выбраны. Это учебное бронирование, оплата не проводится.';
        status.hidden = false;
    });

    updateBooking();
}
