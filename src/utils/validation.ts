// Synchronized verbatim with firebase-blueprint.json -> ContactMessage
export const CONTACT_MESSAGE_CONSTRAINTS = {
  nameMin: 1,
  nameMax: 100,
  emailMin: 5,
  emailMax: 160,
  emailPattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  subjectMin: 0,
  subjectMax: 120,
  messageMin: 5,
  messageMax: 2000,
  allowedStatuses: ['unread', 'read'] as const,
} as const;

export const ADMIN_EMAIL = 'prottoysarker55@gmail.com';

export interface ValidatedContactPayload {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export function validateContactForm(input: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): { ok: true; data: ValidatedContactPayload } | { ok: false; error: string } {
  const name = input.name.trim();
  const email = input.email.trim();
  const subject = input.subject.trim();
  const message = input.message.trim();

  if (name.length < CONTACT_MESSAGE_CONSTRAINTS.nameMin) {
    return { ok: false, error: 'Please enter your name.' };
  }
  if (name.length > CONTACT_MESSAGE_CONSTRAINTS.nameMax) {
    return {
      ok: false,
      error: `Name must be ${CONTACT_MESSAGE_CONSTRAINTS.nameMax} characters or fewer.`,
    };
  }

  if (
    email.length < CONTACT_MESSAGE_CONSTRAINTS.emailMin ||
    email.length > CONTACT_MESSAGE_CONSTRAINTS.emailMax ||
    !CONTACT_MESSAGE_CONSTRAINTS.emailPattern.test(email)
  ) {
    return { ok: false, error: 'Please enter a valid email address.' };
  }

  if (subject.length > CONTACT_MESSAGE_CONSTRAINTS.subjectMax) {
    return {
      ok: false,
      error: `Subject must be ${CONTACT_MESSAGE_CONSTRAINTS.subjectMax} characters or fewer.`,
    };
  }

  if (message.length < CONTACT_MESSAGE_CONSTRAINTS.messageMin) {
    return {
      ok: false,
      error: `Please write a message of at least ${CONTACT_MESSAGE_CONSTRAINTS.messageMin} characters.`,
    };
  }
  if (message.length > CONTACT_MESSAGE_CONSTRAINTS.messageMax) {
    return {
      ok: false,
      error: `Message must be ${CONTACT_MESSAGE_CONSTRAINTS.messageMax} characters or fewer.`,
    };
  }

  return { ok: true, data: { name, email, subject, message } };
}
