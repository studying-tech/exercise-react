import React, { createContext, useContext, useMemo, useState } from "react";

export type Lang = "ja" | "en";
type Dict = Record<string, string>;

const uiJa: Dict = {
  title: "お問い合わせフォーム",
  name: "お名前",
  email: "メールアドレス",
  age: "年齢",
  comment: "コメント",
  optional: "（任意）",
  reqMarkAria: "必須",
  namePh: "山田 太郎",
  emailPh: "example@email.com",
  agePh: "25",
  commentPh: "ご質問やご要望をお聞かせください（200文字以内）",
  submit: "送信する",
  submitting: "送信中...",
  reset: "リセット",
  addPhoneLegend: "追加の電話番号",
  addPhone: "追加",
  deletePhone: "削除",
  phonePh: "03-1234-5678 または 09012345678",
  debug: "デバッグ情報",
  values: "Values:",
  errors: "Errors:",
  touched: "Touched:",
  isValid: "Is Valid:",
  isSubmitting: "Is Submitting:",
};

const uiEn: Dict = {
  title: "Contact Form",
  name: "Name",
  email: "Email",
  age: "Age",
  comment: "Comment",
  optional: "(optional)",
  reqMarkAria: "required",
  namePh: "Taro Yamada",
  emailPh: "example@email.com",
  agePh: "25",
  commentPh: "Tell us your request (within 200 chars)",
  submit: "Submit",
  submitting: "Submitting...",
  reset: "Reset",
  addPhoneLegend: "Additional phone numbers",
  addPhone: "Add",
  deletePhone: "Remove",
  phonePh: "03-1234-5678 or 09012345678",
  debug: "Debug Info",
  values: "Values:",
  errors: "Errors:",
  touched: "Touched:",
  isValid: "Is Valid:",
  isSubmitting: "Is Submitting:",
};

type I18nCtx = {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: keyof typeof uiJa) => string;
};

const I18nContext = createContext<I18nCtx | null>(null);

export const I18nProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLang] = useState<Lang>("ja"); // 既定は日本語（テスト互換）
  const value = useMemo<I18nCtx>(() => {
    const dict = lang === "ja" ? uiJa : uiEn;
    return {
      lang,
      setLang,
      t: (key) => dict[key] ?? String(key),
    };
  }, [lang]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
};

export const useI18n = (): I18nCtx => {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used within I18nProvider");
  return ctx;
};
