import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { OllamaService } from './ollama.service.js';
import { regexParseSMS, matchCategory } from './regex-parser.js';

export interface ParsedTransaction {
  isTransaction: boolean;
  amount?: number;
  type?: 'INCOME' | 'EXPENSE';
  merchant?: string;
  bankName?: string;
  categoryName?: string;
  accountLast4?: string;
  referenceId?: string;
}

export interface SmsParseResult {
  parsed: ParsedTransaction;
  transaction?: Record<string, unknown>;
  method: 'llm' | 'regex';
}

const SYSTEM_PROMPT = `You are a financial SMS parser for Indian banks and payment apps.
You receive a raw SMS message and a list of available spending categories.
Your job is to determine whether the SMS is a financial transaction and extract structured data.

Rules:
- Only flag as a transaction if the SMS is clearly about a debit, credit, payment, or transfer of money.
- OTP messages, promotional offers, balance inquiries, and alerts are NOT transactions.
- Extract the exact amount as a number (no currency symbols).
- Determine type: EXPENSE for debits/payments/purchases, INCOME for credits/refunds/cashback.
- Extract the merchant or payee name. Clean it up (remove VPA suffixes, extra whitespace).
- Identify the bank from the SMS sender or body text.
- Pick the single best matching category from the provided list. If no category fits, use "Other".
- Extract account last 4 digits and reference/UTR number if present.

Respond ONLY with a JSON object, no other text. Use this exact schema:

For transactions:
{"isTransaction":true,"amount":499.00,"type":"EXPENSE","merchant":"Swiggy","bankName":"HDFC","categoryName":"Food & Dining","accountLast4":"1234","referenceId":"UPI123456"}

For non-transactions:
{"isTransaction":false}`;

function buildUserPrompt(smsBody: string, categoryNames: string[]): string {
  return `Categories: ${categoryNames.join(', ')}

SMS: "${smsBody}"`;
}

@Injectable()
export class SmsService {
  private readonly logger = new Logger(SmsService.name);

  constructor(
    private prisma: PrismaService,
    private ollama: OllamaService,
  ) {}

  async parseSms(userId: string, smsBody: string): Promise<SmsParseResult> {
    const categories = await this.prisma.category.findMany({
      where: { OR: [{ isDefault: true }, { userId }] },
    });

    const categoryNames = categories.map((c) => c.name);

    let parsed: ParsedTransaction | null = null;
    let method: 'llm' | 'regex' = 'llm';

    const ollamaUp = await this.ollama.isAvailable();

    if (ollamaUp) {
      try {
        parsed = await this.parseWithLlm(smsBody, categoryNames);
      } catch (err) {
        this.logger.error('LLM parsing failed, falling back to regex', err);
        parsed = null;
      }
    }

    if (!parsed) {
      method = 'regex';
      parsed = this.parseWithRegex(smsBody, categories);
    }

    if (!parsed.isTransaction || !parsed.amount || !parsed.type) {
      return { parsed: { isTransaction: false }, method };
    }

    const category = categories.find(
      (c) => c.name.toLowerCase() === parsed!.categoryName?.toLowerCase(),
    );
    if (!category) {
      return { parsed, method };
    }

    const transaction = await this.prisma.transaction.create({
      data: {
        userId,
        categoryId: category.id,
        type: parsed.type,
        amount: parsed.amount,
        merchant: parsed.merchant ?? 'Unknown',
        note: `Auto-tracked from ${parsed.bankName ?? 'bank'} SMS (${method})`,
        date: new Date(),
        source: 'SMS',
      },
      include: { category: true },
    });

    return { parsed, transaction, method };
  }

  private async parseWithLlm(
    smsBody: string,
    categoryNames: string[],
  ): Promise<ParsedTransaction> {
    const userPrompt = buildUserPrompt(smsBody, categoryNames);
    const raw = await this.ollama.generate(userPrompt, SYSTEM_PROMPT);

    const json = this.extractJson(raw);
    if (!json) {
      throw new Error(`LLM returned invalid JSON: ${raw.slice(0, 200)}`);
    }

    return this.validateParsed(json);
  }

  private parseWithRegex(
    smsBody: string,
    categories: { id: string; name: string }[],
  ): ParsedTransaction {
    const result = regexParseSMS(smsBody);
    if (!result) {
      return { isTransaction: false };
    }

    const categoryId = matchCategory(result.merchant, categories);
    const category = categoryId ? categories.find((c) => c.id === categoryId) : null;

    return {
      isTransaction: true,
      amount: result.amount,
      type: result.type,
      merchant: result.merchant,
      bankName: result.bankName,
      categoryName: category?.name,
      accountLast4: result.accountLast4,
      referenceId: result.referenceId,
    };
  }

  private extractJson(raw: string): Record<string, unknown> | null {
    try {
      return JSON.parse(raw);
    } catch {
      // LLM sometimes wraps JSON in markdown code blocks
      const match = raw.match(/\{[\s\S]*\}/);
      if (match) {
        try {
          return JSON.parse(match[0]);
        } catch {
          return null;
        }
      }
      return null;
    }
  }

  private validateParsed(json: Record<string, unknown>): ParsedTransaction {
    if (json.isTransaction === false) {
      return { isTransaction: false };
    }

    const amount = typeof json.amount === 'number' ? json.amount : parseFloat(String(json.amount));
    if (isNaN(amount) || amount <= 0) {
      return { isTransaction: false };
    }

    const type = String(json.type).toUpperCase();
    if (type !== 'INCOME' && type !== 'EXPENSE') {
      return { isTransaction: false };
    }

    return {
      isTransaction: true,
      amount,
      type: type as 'INCOME' | 'EXPENSE',
      merchant: json.merchant ? String(json.merchant) : undefined,
      bankName: json.bankName ? String(json.bankName) : undefined,
      categoryName: json.categoryName ? String(json.categoryName) : undefined,
      accountLast4: json.accountLast4 ? String(json.accountLast4) : undefined,
      referenceId: json.referenceId ? String(json.referenceId) : undefined,
    };
  }
}
