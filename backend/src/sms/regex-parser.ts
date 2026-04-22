/**
 * Regex-based SMS parser and category matcher.
 * Ported from mobile/src/services/smsParser.ts + categoryMatcher.ts
 * as a fallback when Ollama is unreachable.
 */

export interface RegexParsedSMS {
  amount: number;
  merchant: string;
  type: 'INCOME' | 'EXPENSE';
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

const CATEGORY_KEYWORDS: Record<string, string[]> = {
  'Food & Dining': [
    'swiggy', 'zomato', 'restaurant', 'cafe', 'pizza', 'burger',
    'dominos', 'mcdonald', 'kfc', 'starbucks', 'dunkin', 'subway',
    'food', 'dining', 'eat', 'biryani', 'chai', 'bakery', 'barbeque',
    'dine', 'kitchen', 'dhaba', 'meal', 'lunch', 'dinner', 'breakfast',
    'ubereats', 'eatfit', 'faasos', 'behrouz', 'box8', 'freshmen',
  ],
  'Transport': [
    'uber', 'ola', 'rapido', 'metro', 'irctc', 'railway', 'train',
    'flight', 'airline', 'indigo', 'spicejet', 'vistara', 'makemytrip',
    'goibibo', 'redbus', 'bus', 'cab', 'taxi', 'petrol', 'diesel',
    'fuel', 'parking', 'toll', 'fastag', 'cleartrip', 'yatra',
    'namma', 'auto', 'rickshaw', 'bpcl', 'hpcl', 'iocl',
  ],
  'Shopping': [
    'amazon', 'flipkart', 'myntra', 'ajio', 'nykaa', 'meesho',
    'snapdeal', 'shopclues', 'tatacliq', 'reliance', 'dmart',
    'big bazaar', 'croma', 'vijay sales', 'decathlon', 'ikea',
    'h&m', 'zara', 'lifestyle', 'pantaloons', 'westside', 'mall',
    'store', 'mart', 'shop', 'retail', 'purchase', 'market',
  ],
  'Entertainment': [
    'netflix', 'prime video', 'hotstar', 'disney', 'spotify',
    'youtube', 'jiocinema', 'zee5', 'sonyliv', 'bookmyshow',
    'pvr', 'inox', 'cinema', 'movie', 'theater', 'theatre',
    'game', 'gaming', 'steam', 'playstation', 'xbox', 'concert',
    'event', 'ticket', 'amusement', 'park', 'multiplex',
  ],
  'Utilities': [
    'electricity', 'electric', 'power', 'water', 'gas', 'internet',
    'wifi', 'broadband', 'airtel', 'jio', 'vodafone', 'vi', 'bsnl',
    'recharge', 'postpaid', 'prepaid', 'bill', 'tata power',
    'adani', 'mahanagar', 'bescom', 'mseb', 'phone bill',
    'mobile recharge', 'dth', 'tatasky', 'd2h',
  ],
  'Health': [
    'pharmacy', 'hospital', 'clinic', 'doctor', 'medical',
    'medicine', 'apollo', 'pharmeasy', 'netmeds', '1mg', 'medplus',
    'healthkart', 'gym', 'fitness', 'yoga', 'lab', 'diagnostic',
    'test', 'dental', 'eye', 'therapy', 'wellness', 'cure',
    'cult', 'cultfit', 'practo', 'health', 'lenskart',
  ],
};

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

  const hasAmount = AMOUNT_PATTERNS.some((p) => p.test(text));
  const lower = text.toLowerCase();
  const hasTransactionKeyword = [...DEBIT_KEYWORDS, ...CREDIT_KEYWORDS].some((kw) =>
    lower.includes(kw),
  );

  return hasAmount && hasTransactionKeyword;
}

export function regexParseSMS(text: string): RegexParsedSMS | null {
  if (!isTransactionalSMS(text)) return null;

  const amount = extractAmount(text);
  if (!amount) return null;

  const type = extractType(text);
  if (!type) return null;

  return {
    amount,
    merchant: extractMerchant(text),
    type,
    bankName: extractBank(text),
    accountLast4: extractAccountLast4(text),
    referenceId: extractReferenceId(text),
  };
}

export function matchCategory(
  merchant: string,
  categories: { id: string; name: string }[],
): string | null {
  const lower = merchant.toLowerCase();

  for (const [categoryName, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    for (const keyword of keywords) {
      if (lower.includes(keyword)) {
        const match = categories.find((c) =>
          c.name.toLowerCase().includes(categoryName.toLowerCase().split(' ')[0]),
        );
        if (match) return match.id;
      }
    }
  }

  return null;
}
