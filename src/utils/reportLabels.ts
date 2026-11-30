const CHANNEL_LABELS: Record<string, string> = {
  whatsapp: "WhatsApp",
  instagram: "Instagram",
  facebook: "Facebook",
  ads: "Ads",
  telegram: "Telegram",
  twitter: "Twitter",
};

const STATUS_LABELS: Record<string, string> = {
  open: "Open",
  resolved: "Resolved",
  closed: "Closed",
};

const sentenceCase = (value: string) => (value ? value[0].toUpperCase() + value.slice(1) : "");

export const channelLabel = (value?: string | null): string => {
  const text = String(value || "");
  return CHANNEL_LABELS[text.toLowerCase()] || sentenceCase(text);
};

export const statusLabel = (value?: string | null): string => {
  const text = String(value || "");
  return STATUS_LABELS[text.toLowerCase()] || sentenceCase(text);
};

export const REPORT_CHANNELS = Object.keys(CHANNEL_LABELS);
