import type {
  AIRecommendationItem,
  AIRecommendationResult,
  Product,
} from '@/types/ecommerce';

interface ParsedIntent {
  raw: string;
  tokens: string[];
  minPrice?: number;
  maxPrice?: number;
  wantsBudgetFriendly: boolean;
  wantsPremium: boolean;
  inferredCategories: string[];
  expandedKeywords: string[];
}

const USE_CASE_SYNONYMS: Array<{
  triggers: string[];
  categories: string[];
  keywords: string[];
}> = [
  {
    triggers: ['wfh', 'office', 'desk', 'work', 'coding', 'developer', 'study', 'ergonomic', 'typing', 'keyboard', 'laptop'],
    categories: ['Workspace', 'Smart Home'],
    keywords: ['desk', 'office', 'wfh', 'coding', 'typing', 'ergonomic', 'laptop', 'study', 'productivity'],
  },
  {
    triggers: ['gym', 'fitness', 'workout', 'run', 'running', 'exercise', 'health', 'sport', 'sleep', 'watch', 'tracker'],
    categories: ['Wearables', 'Audio'],
    keywords: ['fitness', 'running', 'workout', 'gym', 'health', 'smartwatch', 'gps', 'sleep'],
  },
  {
    triggers: ['travel', 'commute', 'flight', 'plane', 'trip', 'portable', 'bag'],
    categories: ['Audio', 'Accessories', 'Workspace'],
    keywords: ['travel', 'commute', 'flight', 'wireless', 'anc', 'charging', 'power'],
  },
  {
    triggers: ['music', 'audio', 'sound', 'earbuds', 'headphones', 'anc', 'noise', 'quiet', 'focus', 'studio'],
    categories: ['Audio'],
    keywords: ['music', 'anc', 'noise cancelling', 'wireless', 'studio', 'focus'],
  },
  {
    triggers: ['charge', 'charger', 'charging', 'power', 'battery', 'usb', 'usbc', 'cord', 'dock', 'stand'],
    categories: ['Accessories', 'Workspace'],
    keywords: ['charging', 'usb-c', 'power', 'stand', 'phone', 'laptop'],
  },
  {
    triggers: ['light', 'lamp', 'lighting', 'dark', 'night', 'reading'],
    categories: ['Smart Home'],
    keywords: ['lighting', 'smart', 'reading', 'desk'],
  },
  {
    triggers: ['gift', 'present', 'birthday', 'friend', 'coworker'],
    categories: ['Smart Home', 'Accessories', 'Workspace'],
    keywords: ['gift', 'budget', 'desk', 'travel'],
  },
];

const STOP_WORDS = new Set([
  'i', 'me', 'my', 'for', 'a', 'an', 'the', 'to', 'of', 'in', 'on', 'with',
  'and', 'or', 'under', 'below', 'less', 'than', 'over', 'above', 'more',
  'between', 'around', 'budget', 'need', 'want', 'looking', 'find', 'show',
  'recommend', 'something', 'good', 'best', 'some', 'please', 'help', 'buy',
  'price', 'max', 'min', 'up',
]);

function parseUserIntent(query: string): ParsedIntent {
  const normalized = query.toLowerCase().trim();
  let minPrice: number | undefined;
  let maxPrice: number | undefined;

  const rangeMatch = normalized.match(
    /(?:between\s*\$?\s*(\d+(?:\.\d+)?)\s*(?:and|to|-)\s*\$?\s*(\d+(?:\.\d+)?))|(?:\$?\s*(\d+(?:\.\d+)?)\s*-\s*\$?\s*(\d+(?:\.\d+)?))/
  );
  if (rangeMatch) {
    const low = Number(rangeMatch[1] ?? rangeMatch[3]);
    const high = Number(rangeMatch[2] ?? rangeMatch[4]);
    if (Number.isFinite(low) && Number.isFinite(high)) {
      minPrice = Math.min(low, high);
      maxPrice = Math.max(low, high);
    }
  }

  if (maxPrice === undefined) {
    const maxMatch = normalized.match(
      /(?:under|below|less than|max(?:imum)?|up to|within|budget(?: of)?|<=)\s*\$?\s*(\d+(?:\.\d+)?)/
    );
    if (maxMatch) {
      const parsed = Number(maxMatch[1]);
      if (Number.isFinite(parsed) && parsed > 0) {
        maxPrice = parsed;
      }
    }
  }

  if (minPrice === undefined) {
    const minMatch = normalized.match(/(?:over|above|more than|at least|min(?:imum)?|>=)\s*\$?\s*(\d+(?:\.\d+)?)/);
    if (minMatch) {
      const parsed = Number(minMatch[1]);
      if (Number.isFinite(parsed) && parsed >= 0) {
        minPrice = parsed;
      }
    }
  }

  if (maxPrice === undefined && minPrice === undefined) {
    const aroundMatch = normalized.match(/(?:around|about|near|~)\s*\$?\s*(\d+(?:\.\d+)?)/);
    if (aroundMatch) {
      const center = Number(aroundMatch[1]);
      if (Number.isFinite(center) && center > 0) {
        minPrice = Math.max(0, Math.round(center * 0.6));
        maxPrice = Math.round(center * 1.25);
      }
    }
  }

  const rawTokens = normalized
    .replace(/[^a-z0-9$\-\s]/g, ' ')
    .split(/\s+/)
    .filter((token) => token.length > 1 && !STOP_WORDS.has(token) && !/^\$?\d+(?:\.\d+)?$/.test(token));

  const inferredCategories = new Set<string>();
  const expandedKeywords = new Set<string>();

  for (const group of USE_CASE_SYNONYMS) {
    const matchedTrigger = group.triggers.some(
      (trigger) => normalized.includes(trigger) || rawTokens.includes(trigger)
    );
    if (matchedTrigger) {
      group.categories.forEach((cat) => inferredCategories.add(cat));
      group.keywords.forEach((kw) => expandedKeywords.add(kw));
    }
  }

  const wantsBudgetFriendly = /\b(cheap|affordable|inexpensive|budget|value)\b/.test(normalized);
  const wantsPremium = /\b(premium|pro|high[- ]end|flagship|luxury|studio)\b/.test(normalized);

  return {
    raw: query.trim(),
    tokens: rawTokens,
    minPrice,
    maxPrice,
    wantsBudgetFriendly,
    wantsPremium,
    inferredCategories: Array.from(inferredCategories),
    expandedKeywords: Array.from(expandedKeywords),
  };
}

function buildReason(product: Product, intent: ParsedIntent, matchedSignals: string[]): string {
  const parts: string[] = [];

  if (matchedSignals.length > 0) {
    parts.push(`Matches ${matchedSignals.slice(0, 3).join(', ')}`);
  } else {
    parts.push(`Top-rated ${product.category.toLowerCase()} pick`);
  }

  if (intent.maxPrice !== undefined && product.price <= intent.maxPrice) {
    parts.push(`within your $${intent.maxPrice.toFixed(0)} budget`);
  } else if (intent.wantsBudgetFriendly && product.price <= 75) {
    parts.push('great value price');
  }

  if (product.stock <= 0) {
    parts.push('currently out of stock');
  } else if (product.stock <= 3) {
    parts.push(`only ${product.stock} left`);
  }

  return `${parts.join(' · ')}.`;
}

export function getLocalRecommendations(query: string, products: Product[]): AIRecommendationResult {
  const trimmed = query.trim();
  const inStockProducts = products.filter((p) => p.stock > 0);

  if (!trimmed) {
    const featured = [...inStockProducts]
      .sort((a, b) => b.rating - a.rating)
      .slice(0, 3)
      .map((product) => ({
        product,
        score: product.rating,
        reason: `Customer favorite (${product.rating.toFixed(1)}★) in ${product.category}.`,
      }));

    return {
      source: 'local',
      summary:
        'Describe a budget, category, or use case (for example: "WFH desk gear under $150" or "gym audio") and I will find the best in-stock matches. Here are our top-rated picks right now:',
      recommendations: featured,
    };
  }

  const intent = parseUserIntent(trimmed);
  const scored: AIRecommendationItem[] = [];

  for (const product of products) {
    const categoryLower = product.category.toLowerCase();
    const nameLower = product.name.toLowerCase();
    const descLower = product.description.toLowerCase();
    const highlightsLower = product.highlights.map((h) => h.toLowerCase());

    let score = 0;
    const matchedSignals: string[] = [];

    if (intent.minPrice !== undefined && product.price < intent.minPrice) {
      continue;
    }
    if (intent.maxPrice !== undefined && product.price > intent.maxPrice) {
      continue;
    }

    if (intent.inferredCategories.some((cat) => cat.toLowerCase() === categoryLower)) {
      score += 4;
      matchedSignals.push(product.category);
    }

    for (const token of intent.tokens) {
      if (categoryLower.includes(token)) {
        score += 4;
        if (!matchedSignals.includes(product.category)) {
          matchedSignals.push(product.category);
        }
      }
      if (nameLower.includes(token)) {
        score += 5;
        matchedSignals.push(token);
      }
      if (highlightsLower.some((h) => h.includes(token))) {
        score += 3;
        if (!matchedSignals.includes(token)) {
          matchedSignals.push(token);
        }
      }
      if (descLower.includes(token)) {
        score += 2;
      }
    }

    for (const kw of intent.expandedKeywords) {
      if (highlightsLower.some((h) => h.includes(kw)) || descLower.includes(kw)) {
        score += 2;
      }
    }

    if (intent.wantsBudgetFriendly) {
      if (product.price <= 75) score += 3;
      else if (product.price <= 130) score += 1;
    }

    if (intent.wantsPremium && product.price >= 140) {
      score += 2;
    }

    if (intent.maxPrice !== undefined && product.price <= intent.maxPrice) {
      score += 2;
    }

    const hasSemanticQuery = intent.tokens.length > 0 || intent.inferredCategories.length > 0;
    if (hasSemanticQuery && score === 0) {
      continue;
    }

    if (product.stock > 0) {
      score += 1.5;
    } else {
      score -= 4;
    }

    score += product.rating * 0.3;

    scored.push({
      product,
      score,
      reason: buildReason(product, intent, matchedSignals),
    });
  }

  const inStockMatches = scored
    .filter((item) => item.product.stock > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4);

  if (inStockMatches.length > 0) {
    const budgetText =
      intent.minPrice !== undefined && intent.maxPrice !== undefined
        ? ` between $${intent.minPrice} and $${intent.maxPrice}`
        : intent.maxPrice !== undefined
          ? ` under $${intent.maxPrice}`
          : intent.minPrice !== undefined
            ? ` over $${intent.minPrice}`
            : '';

    return {
      source: 'local',
      summary: `Found ${inStockMatches.length} in-stock recommendation${inStockMatches.length > 1 ? 's' : ''} for "${trimmed}"${budgetText}.`,
      recommendations: inStockMatches,
    };
  }

  const outOfStockMatch = scored.find((item) => item.product.stock <= 0);
  const fallbackPool =
    intent.maxPrice !== undefined
      ? inStockProducts.filter((p) => p.price <= intent.maxPrice!)
      : inStockProducts;

  const alternatives = (fallbackPool.length > 0 ? fallbackPool : inStockProducts)
    .slice()
    .sort((a, b) =>
      intent.maxPrice !== undefined ? a.price - b.price : b.rating - a.rating
    )
    .slice(0, 3)
    .map((product) => ({
      product,
      score: product.rating,
      reason: `Alternative in-stock option (${product.category}, $${product.price.toFixed(2)}).`,
    }));

  const noMatchReason = outOfStockMatch
    ? `"${outOfStockMatch.product.name}" matches your request, but it is currently out of stock.`
    : `No exact in-stock match for "${trimmed}".`;

  return {
    source: 'local',
    summary:
      alternatives.length > 0
        ? `${noMatchReason} Here are the closest in-stock alternatives:`
        : `${noMatchReason} Try broadening your budget or search terms.`,
    recommendations: alternatives,
  };
}

interface ExternalAIResponse {
  summary?: unknown;
  recommendations?: Array<{ productId?: unknown; reason?: unknown }>;
}

/**
 * Queries an optional external AI endpoint when EXPO_PUBLIC_AI_API_URL is set,
 * and falls back safely to the offline local matcher if unconfigured or unreachable.
 */
export async function getShoppingRecommendations(
  query: string,
  products: Product[]
): Promise<AIRecommendationResult> {
  const trimmed = query.trim();
  const apiUrl = process.env.EXPO_PUBLIC_AI_API_URL?.trim();
  const apiKey = process.env.EXPO_PUBLIC_AI_API_KEY?.trim();

  if (!apiUrl || !trimmed) {
    return getLocalRecommendations(trimmed, products);
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 8000);

  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (apiKey) {
      headers.Authorization = `Bearer ${apiKey}`;
    }

    const response = await fetch(apiUrl, {
      method: 'POST',
      headers,
      signal: controller.signal,
      body: JSON.stringify({
        query: trimmed,
        products: products.map((p) => ({
          id: p.id,
          name: p.name,
          category: p.category,
          price: p.price,
          stock: p.stock,
          description: p.description,
          highlights: p.highlights,
        })),
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = (await response.json()) as ExternalAIResponse;
    if (!Array.isArray(data.recommendations)) {
      throw new Error('Invalid AI payload');
    }

    const productMap = new Map(products.map((p) => [p.id, p]));
    const mapped: AIRecommendationItem[] = [];

    for (const item of data.recommendations) {
      if (typeof item.productId !== 'string') continue;
      const product = productMap.get(item.productId);
      if (!product) continue;
      mapped.push({
        product,
        score: 10 - mapped.length,
        reason:
          typeof item.reason === 'string' && item.reason.trim().length > 0
            ? item.reason.trim()
            : `${product.category} pick at $${product.price.toFixed(2)}.`,
      });
    }

    if (mapped.length === 0) {
      return getLocalRecommendations(trimmed, products);
    }

    return {
      source: 'external',
      summary:
        typeof data.summary === 'string' && data.summary.trim().length > 0
          ? data.summary.trim()
          : `AI picks for "${trimmed}":`,
      recommendations: mapped.slice(0, 4),
    };
  } catch {
    const fallback = getLocalRecommendations(trimmed, products);
    return {
      ...fallback,
      usedFallbackNotice: 'External AI unavailable — answered with local smart matcher.',
    };
  } finally {
    clearTimeout(timeoutId);
  }
}
