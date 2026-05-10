const templates = [
  {
    id: 'price-radar',
    label: 'PriceRadar',
    icon: '💰',
    prompt: 'Extract product name, current price, original MRP, discount percentage, stock availability, seller name',
  },
  {
    id: 'lead-info',
    label: 'Lead Info',
    icon: '🎯',
    prompt: 'Extract company name, founder names, email addresses, phone numbers, services offered, location',
  },
  {
    id: 'company-overview',
    label: 'Company Overview',
    icon: '🏢',
    prompt: 'Extract what the company does, target customers, pricing plans, tech stack, social media links',
  },
  {
    id: 'article',
    label: 'Article',
    icon: '📰',
    prompt: 'Extract article title, author name, publish date, main summary, key points as array',
  },
  {
    id: 'list-extractor',
    label: 'List Extractor',
    icon: '📋',
    prompt: 'Extract all repeated items on this page as a structured list with all their attributes',
  },
]

export default templates
