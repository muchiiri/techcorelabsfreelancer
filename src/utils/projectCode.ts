/**
 * Generate a unique 6-character project code in format #[Letter][4 Digits]
 * Example: #A9904, #B1234, #Z9999
 */
export const generateProjectCode = (): string => {
  // Generate random uppercase letter (A-Z)
  const letter = String.fromCharCode(65 + Math.floor(Math.random() * 26));
  
  // Generate 4 random digits (0000-9999)
  const digits = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  
  return `#${letter}${digits}`;
};

/**
 * Validate project code format
 */
export const isValidProjectCode = (code: string): boolean => {
  const regex = /^#[A-Z]\d{4}$/;
  return regex.test(code);
};

/**
 * Check if project code is unique (requires existing codes list)
 */
export const generateUniqueProjectCode = (existingCodes: string[]): string => {
  let code = generateProjectCode();
  let attempts = 0;
  const maxAttempts = 100;
  
  // Keep generating until we get a unique code (with safety limit)
  while (existingCodes.includes(code) && attempts < maxAttempts) {
    code = generateProjectCode();
    attempts++;
  }
  
  if (attempts >= maxAttempts) {
    // If we somehow exhaust attempts, add timestamp suffix
    const timestamp = Date.now().toString().slice(-3);
    code = `#${String.fromCharCode(65 + Math.floor(Math.random() * 26))}${timestamp}`;
  }
  
  return code;
};
