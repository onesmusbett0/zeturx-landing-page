const messages = {
  name: {
    valueMissing: 'Drop your name so I know who I’m replying to.',
    tooShort: 'Use at least 2 characters.',
  },
  email: {
    valueMissing: 'I need an email to send the reply.',
    typeMismatch: 'Use a valid email address.',
  },
  brand: {
    valueMissing: 'Tell me the brand or project name.',
    tooShort: 'Brand name looks a little short.',
  },
  budget: {
    valueMissing: 'Pick the budget range for the brief.',
  },
  message: {
    valueMissing: 'Add a quick brief before sending.',
    tooShort: 'Give me a little more detail so I can scope it properly.',
  },
};

function getErrorMessage(input) {
  const fieldMessages = messages[input.name] || {};
  const validity = input.validity;

  if (validity.valueMissing) return fieldMessages.valueMissing || 'This field is required.';
  if (validity.typeMismatch) return fieldMessages.typeMismatch || 'Please enter a valid value.';
  if (validity.tooShort) return fieldMessages.tooShort || 'Please add a little more detail.';
  return '';
}

function setFieldState(input) {
  const field = input.closest('.field');
  const errorNode = field?.querySelector('.field__error');
  const message = getErrorMessage(input);

  if (!field || !errorNode) return !message;

  field.classList.toggle('is-invalid', Boolean(message));
  errorNode.textContent = message;

  return !message;
}

function clearFieldState(input) {
  const field = input.closest('.field');
  const errorNode = field?.querySelector('.field__error');

  field?.classList.remove('is-invalid');
  if (errorNode) errorNode.textContent = '';
}

export function initForms() {
  const form = document.getElementById('contactForm');
  const submitButton = document.getElementById('submitButton');
  const submitLabel = submitButton?.querySelector('.submit-button__label');
  const formStatus = document.getElementById('formStatus');
  const newsletterForm = document.getElementById('newsletterForm');
  const newsletterStatus = document.getElementById('newsletterStatus');

  if (form && submitButton && submitLabel && formStatus) {
    const fields = [...form.querySelectorAll('input, select, textarea')];

    fields.forEach((input) => {
      input.addEventListener('blur', () => setFieldState(input));
      input.addEventListener('input', () => {
        if (input.closest('.field')?.classList.contains('is-invalid')) {
          setFieldState(input);
        }
      });
      input.addEventListener('change', () => {
        if (submitButton.classList.contains('is-success')) {
          submitButton.classList.remove('is-success');
          submitLabel.textContent = 'Send request';
        }
      });
    });

    form.addEventListener('submit', async (event) => {
      event.preventDefault();

      const valid = fields.map((input) => setFieldState(input)).every(Boolean);
      if (!valid) {
        formStatus.textContent = 'Fix the highlighted fields and send again.';
        const firstInvalid = form.querySelector('.is-invalid input, .is-invalid select, .is-invalid textarea');
        firstInvalid?.focus();
        return;
      }

      submitButton.disabled = true;
      submitButton.classList.remove('is-success');
      submitButton.classList.add('is-loading');
      submitLabel.textContent = 'Sending';
      formStatus.textContent = '';

      try {
        const response = await fetch('https://jsonplaceholder.typicode.com/posts', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(Object.fromEntries(new FormData(form).entries())),
        });

        if (!response.ok) {
          throw new Error('Request failed');
        }

        submitButton.classList.remove('is-loading');
        submitButton.classList.add('is-success');
        submitLabel.textContent = 'Sent';
        formStatus.textContent = 'Brief received. I’ll reply within 48 hours.';
        form.reset();
        fields.forEach(clearFieldState);
      } catch (error) {
        submitButton.classList.remove('is-loading');
        submitLabel.textContent = 'Send request';
        formStatus.textContent = 'Couldn’t send that right now. Try again in a minute.';
      } finally {
        submitButton.disabled = false;
      }
    });
  }

  if (newsletterForm && newsletterStatus) {
    newsletterForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const emailInput = newsletterForm.querySelector('input[type="email"]');
      if (!emailInput || !newsletterForm.checkValidity()) {
        newsletterStatus.textContent = 'Drop a valid email to join the squad.';
        emailInput?.focus();
        return;
      }

      newsletterForm.reset();
      newsletterStatus.textContent = 'You’re in. Next drop lands Friday.';
    });
  }
}
