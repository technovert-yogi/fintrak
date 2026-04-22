export interface ParsedSMS {
  amount: number;
  merchant: string;
  type: 'INCOME' | 'EXPENSE';
  date: string;
  bankName: string;
  accountLast4?: string;
  referenceId?: string;
}

const DEBIT_KEYWORDS = [
  'debited', 'debit', 'spent', 'paid', 'withdrawn', 'purchase',
  'transferred', 'payment', 'deducted', 'dr', 'sent',
];

const CREDIT_KEYWORDS = [
  'credited', 'credit', 'received', 'refund', 'cashback',
  'deposited', 'cr', 'added',
];

const BANK_PATTERNS: Record<string, RegExp> = {
  'HDFC': /hdfc/i,
  'SBI': /sbi|state bank/i,
  'ICICI': /icici/i,
  'Axis': /axis/i,
  'Kotak': /kotak/i,
  'PNB': /pnb|punjab national/i,
  'BOB': /bob|bank of baroda/i,
  'IndusInd': /indusind/i,
  'Yes Bank': /yes bank/i,
  'IDBI': /idbi/i,
  'Canara': /canara/i,
  'Union Bank': /union bank/i,
  'Paytm': /paytm/i,
  'PhonePe': /phonepe/i,
  'GPay': /gpay|google pay/i,
};

const AMOUNT_PATTERNS = [
  /(?:rs\.?|inr|₹)\s*([\d,]+(?:\.\d{1,2})?)/i,
  /([\d,]+(?:\.\d{1,2})?)\s*(?:rs\.?|inr|₹)/i,
  /(?:amount|amt)\s*(?:of\s*)?(?:rs\.?|inr|₹)?\s*([\d,]+(?:\.\d{1,2})?)/i,
];

const MERCHANT_PATTERNS = [
  /(?:at|to|from|towards|for|via)\s+([A-Za-z0-9][\w\s&'.,-]{1,40}?)(?:\s+on|\s+ref|\s+upi|\s*\.|\s*$)/i,
  /(?:info|VPA)\s*[:\-]?\s*([A-Za-z][\w\s&'.,-]{1,30})/i,
  /upi[:\-]([A-Za-z][\w\s&'.,-]{1,30})/i,
];

const ACCOUNT_PATTERN = /(?:a\/c|acct?|account|card)\s*(?:no\.?\s*)?(?:xx|[*x]+)?\s*(\d{4})/i;
const REF_PATTERN = /(?:ref|txn|utr)\s*(?:no\.?\s*)?[:\-]?\s*([A-Za-z0-9]+)/i;

function extractAmount(text: string): number | null {
  for (const pattern of AMOUNT_PATTERNS) {
    const match = text.match(pattern);
    if (match) {
      const raw = match[1].replace(/,/g, '');
      const value = parseFloat(raw);
      if (!isNaN(value) && value > 0 && value < 10_000_000) {
        return value;
      }
    }
  }
  return null;
}

function extractType(text: string): 'INCOME' | 'EXPENSE' | null {
  const lower = text.toLowerCase();
  for (const kw of DEBIT_KEYWORDS) {
    if (lower.includes(kw)) return 'EXPENSE';
  }
  for (const kw of CREDIT_KEYWORDS) {
    if (lower.includes(kw)) return 'INCOME';
  }
  return null;
}

function extractMerchant(text: string): string {
  for (const pattern of MERCHANT_PATTERNS) {
    const match = text.match(pattern);
    if (match) {
      return match[1].trim().replace(/\s+/g, ' ');
    }
  }
  return 'Unknown';
}

function extractBank(text: string): string {
  for (const [name, pattern] of Object.entries(BANK_PATTERNS)) {
    if (pattern.test(text)) return name;
  }
  return 'Unknown Bank';
}

function extractAccountLast4(text: string): string | undefined {
  const match = text.match(ACCOUNT_PATTERN);
  return match ? match[1] : undefined;
}

function extractReferenceId(text: string): string | undefined {
  const match = text.match(REF_PATTERN);
  return match ? match[1] : undefined;
}

export function isTransactionalSMS(text: string): boolean {
  if (!text || text.length < 20) return false;

  const lower = text.toLowerCase();
  const hasAmount = AMOUNT_PATTERNS.some((p) => p.test(text));
  const hasTransactionKeyword = [...DEBIT_KEYWORDS, ...CREDIT_KEYWORDS].some((kw) =>
    lower.includes(kw),
  );

  return hasAmount && hasTransactionKeyword;
}

export function parseSMS(text: string): ParsedSMS | null {
  if (!isTransactionalSMS(text)) return null;

  const amount = extractAmount(text);
  if (!amount) return null;

  const type = extractType(text);
  if (!type) return null;

  return {
    amount,
    merchant: extractMerchant(text),
    type,
    date: new Date().toISOString(),
    bankName: extractBank(text),
    accountLast4: extractAccountLast4(text),
    referenceId: extractReferenceId(text),
  };
}
