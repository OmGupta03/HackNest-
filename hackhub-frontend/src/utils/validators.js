export const emailRule = {
  required: 'Email is required',
  pattern: {
    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    message: 'Enter a valid email address',
  },
};

export const passwordRule = {
  required: 'Password is required',
  minLength: { value: 6, message: 'Password must be at least 6 characters' },
};

export const requiredRule = (label) => ({
  required: `${label} is required`,
});

export const urlRule = (label, required = false) => ({
  ...(required ? { required: `${label} is required` } : {}),
  pattern: {
    value: /^https?:\/\/.+/i,
    message: `${label} must be a valid URL starting with http:// or https://`,
  },
});

export const positiveNumberRule = (label) => ({
  required: `${label} is required`,
  min: { value: 1, message: `${label} must be at least 1` },
  valueAsNumber: true,
});

export const dateAfterToday = (label) => ({
  required: `${label} is required`,
  validate: (value) => new Date(value) > new Date() || `${label} must be in the future`,
});
