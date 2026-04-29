import i18n from '@/lib/i18n';

export const formatCurrency = (amount: number, hideBalance?: boolean) => {
  if (hideBalance) return "********";
  
  const currentLang = i18n.language === 'vi' ? 'vi-VN' : 'en-US';
  
  return new Intl.NumberFormat(currentLang, {
    style: "currency",
    currency: "VND",
  }).format(amount);
};
