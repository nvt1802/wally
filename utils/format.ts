import i18n from "@/lib/i18n";

export const formatCurrency = (amount: number, hideBalance?: boolean) => {
  if (hideBalance) return "********";

  const isVi = i18n.language === "vi";

  if (isVi) {
    // Format VND with dot as thousands separator manually to ensure consistency in RN environment
    const formatted = new Intl.NumberFormat("en-US", {
      maximumFractionDigits: 0,
    })
      .format(amount)
      .replace(/,/g, ".");
    return `${formatted} ₫`;
  }

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(amount);
};

export const formatCurrencyInput = (value: string) => {
  if (!value) return "";
  const numericValue = value.replace(/[^0-9]/g, "");
  if (!numericValue) return "";

  const isVi = i18n.language === "vi";
  const formatted = new Intl.NumberFormat("en-US").format(
    parseInt(numericValue),
  );

  return isVi ? formatted.replace(/,/g, ".") : formatted;
};
