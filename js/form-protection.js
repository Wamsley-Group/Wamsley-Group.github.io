(function() {
    'use strict';

    const HOLD_MS = 1500;
    const MIN_FILL_MS = 3000;
    const phonePattern = /^[+()\d][\d\s().+-]{6,19}$/;

    function protect(form, button, onSubmit) {
        const startedAt = Date.now();
        const error = form.querySelector('[data-form-error]');
        let holdTimer = null;
        let holdAuthorized = false;

        function cancelHold() {
            clearTimeout(holdTimer);
            holdTimer = null;
            button.classList.remove('holding');
        }

        function startHold() {
            if (holdTimer || button.disabled) return;
            button.classList.add('holding');
            holdTimer = setTimeout(function() {
                holdTimer = null;
                button.classList.remove('holding');
                holdAuthorized = true;
                form.requestSubmit();
            }, HOLD_MS);
        }

        button.addEventListener('pointerdown', function(event) {
            if (event.button === 0) startHold();
        });
        ['pointerup', 'pointerleave', 'pointercancel'].forEach(function(type) {
            button.addEventListener(type, cancelHold);
        });
        button.addEventListener('keydown', function(event) {
            if (event.key === ' ' || event.key === 'Enter') {
                event.preventDefault();
                if (!event.repeat) startHold();
            }
        });
        button.addEventListener('keyup', cancelHold);
        button.addEventListener('blur', cancelHold);
        button.addEventListener('contextmenu', function(event) {
            event.preventDefault();
        });

        form.addEventListener('submit', function(event) {
            if (!holdAuthorized) {
                event.preventDefault();
                return;
            }
            holdAuthorized = false;
            error.hidden = true;

            const honey = form.querySelector('[name="_honey"]');
            const phones = Array.from(form.querySelectorAll('input[type="tel"]'));
            const looksAutomated =
                (honey && honey.value !== '') ||
                Date.now() - startedAt < MIN_FILL_MS ||
                phones.length === 0 ||
                phones.some(function(phone) {
                    return !phonePattern.test(phone.value.trim());
                });

            if (looksAutomated) {
                event.preventDefault();
                error.textContent = 'Please check your phone number and try again in a moment.';
                error.hidden = false;
                return;
            }

            if (onSubmit) {
                event.preventDefault();
                onSubmit();
            }
        });
    }

    document.querySelectorAll('form[data-spam-protection]').forEach(function(form) {
        const button = form.querySelector('[data-hold-submit]');
        const error = form.querySelector('[data-form-error]');
        if (button && error) protect(form, button);
    });

    window.WamsleyFormProtection = { protect: protect };
})();
