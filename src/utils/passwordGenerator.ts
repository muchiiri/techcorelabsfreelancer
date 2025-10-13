/**
 * Generate a random temporary password
 * Format: 3 words + 2 numbers + 1 special character
 * Example: Bright-Sky-Ocean-42!
 */
export const generateTemporaryPassword = (): string => {
  const words = [
    'Bright', 'Swift', 'Noble', 'Brave', 'Clear', 'Bold', 'Calm', 'Pure',
    'Sky', 'Moon', 'Star', 'Sun', 'Wave', 'Wind', 'Fire', 'Rain',
    'Ocean', 'River', 'Lake', 'Hill', 'Peak', 'Path', 'Road', 'Gate',
    'Light', 'Dark', 'Dawn', 'Dusk', 'Storm', 'Cloud', 'Mist', 'Frost'
  ];

  const specialChars = '!@#$%&*';
  
  // Pick 3 random words
  const selectedWords = [];
  for (let i = 0; i < 3; i++) {
    const randomIndex = Math.floor(Math.random() * words.length);
    selectedWords.push(words[randomIndex]);
  }
  
  // Generate 2 random numbers (10-99)
  const num1 = Math.floor(Math.random() * 90) + 10;
  const num2 = Math.floor(Math.random() * 10);
  
  // Pick random special character
  const specialChar = specialChars[Math.floor(Math.random() * specialChars.length)];
  
  // Combine: Word-Word-Word-Number-SpecialChar
  return `${selectedWords.join('-')}-${num1}${num2}${specialChar}`;
};

/**
 * Generate a simple 8-character alphanumeric password
 */
export const generateSimplePassword = (): string => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
  let password = '';
  for (let i = 0; i < 8; i++) {
    password += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return password;
};

/**
 * Copy text to clipboard
 */
export const copyToClipboard = async (text: string): Promise<boolean> => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (err) {
    // Fallback for older browsers
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-999999px';
    document.body.appendChild(textArea);
    textArea.select();
    try {
      document.execCommand('copy');
      document.body.removeChild(textArea);
      return true;
    } catch (error) {
      document.body.removeChild(textArea);
      return false;
    }
  }
};
