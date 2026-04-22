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
