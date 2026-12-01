const PRIMARY_WHATSAPP_NUMBER = "923000288366";

function buildWhatsAppUrl(values) {
  const message = [
    `Name: ${values.name.trim()}`,
    `Email: ${values.email.trim()}`,
    `Subject: ${values.subject.trim()}`,
    `Message: ${values.message.trim()}`
  ].join("\n");

  return `https://wa.me/${PRIMARY_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

function validateContactValues(values) {
  const errors = {};

  if (!values.name.trim()) {
    errors.name = "Please enter your name.";
  }
  if (!values.email.trim()) {
    errors.email = "Please enter your email address.";
  } else if (!/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(values.email.trim())) {
    errors.email = "Please enter a valid email address.";
  }
  if (!values.subject.trim()) {
    errors.subject = "Please enter a subject.";
  }
  if (!values.message.trim()) {
    errors.message = "Please enter your message.";
  }

  return errors;
}

module.exports = {
  PRIMARY_WHATSAPP_NUMBER,
  buildWhatsAppUrl,
  validateContactValues
};
