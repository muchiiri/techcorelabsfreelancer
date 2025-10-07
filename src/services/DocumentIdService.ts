import { DocumentType, DocumentSequence } from '@/types';

class DocumentIdService {
  private static getStorageKey(type: DocumentType, date: string): string {
    return `${type}_sequence_${date}`;
  }

  private static getPrefix(type: DocumentType): string {
    switch (type) {
      case 'quote':
        return 'QT';
      case 'invoice':
        return 'INV';
      case 'receipt':
        return 'RPT';
      default:
        throw new Error(`Unknown document type: ${type}`);
    }
  }

  private static getCurrentDateString(): string {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}${month}${day}`;
  }

  private static getSequence(type: DocumentType, date: string): number {
    const key = this.getStorageKey(type, date);
    const stored = localStorage.getItem(key);
    
    if (stored) {
      const sequence: DocumentSequence = JSON.parse(stored);
      return sequence.sequence;
    }
    
    return 0;
  }

  private static setSequence(type: DocumentType, date: string, sequence: number): void {
    const key = this.getStorageKey(type, date);
    const data: DocumentSequence = { date, sequence };
    localStorage.setItem(key, JSON.stringify(data));
  }

  static generateId(type: DocumentType): string {
    const date = this.getCurrentDateString();
    const currentSequence = this.getSequence(type, date);
    const newSequence = currentSequence + 1;
    
    this.setSequence(type, date, newSequence);
    
    const prefix = this.getPrefix(type);
    const sequenceStr = String(newSequence).padStart(3, '0');
    
    return `#${prefix}${date}-${sequenceStr}`;
  }

  static validateId(id: string, type: DocumentType): boolean {
    const prefix = this.getPrefix(type);
    const pattern = new RegExp(`^#${prefix}\\d{8}-\\d{3}$`);
    return pattern.test(id);
  }

  static parseId(id: string): { type: DocumentType | null; date: string; sequence: number } | null {
    const match = id.match(/^#(QT|INV|RPT)(\d{8})-(\d{3})$/);
    
    if (!match) {
      return null;
    }

    const [, typePrefix, date, sequenceStr] = match;
    
    let type: DocumentType | null = null;
    switch (typePrefix) {
      case 'QT':
        type = 'quote';
        break;
      case 'INV':
        type = 'invoice';
        break;
      case 'RPT':
        type = 'receipt';
        break;
    }

    return {
      type,
      date,
      sequence: parseInt(sequenceStr, 10)
    };
  }

  static getNextId(type: DocumentType): string {
    const date = this.getCurrentDateString();
    const currentSequence = this.getSequence(type, date);
    const nextSequence = currentSequence + 1;
    
    const prefix = this.getPrefix(type);
    const sequenceStr = String(nextSequence).padStart(3, '0');
    
    return `#${prefix}${date}-${sequenceStr}`;
  }

  static resetSequence(type: DocumentType, date?: string): void {
    const targetDate = date || this.getCurrentDateString();
    this.setSequence(type, targetDate, 0);
  }
}

export default DocumentIdService;