// src/components/ContactForm.tsx
/**
 * React Form Components - Contact Form
 * i18n 対応・動的電話番号対応・localStorage 永続化
 */
import type React from "react";
import { useForm } from "../hooks/useForm";
import InputField from "./InputField";
import { useI18n } from "../i18n";

interface ContactFormData {
  name: string;
  email: string;
  age: string;
  comment: string;
  phoneDraft: string; // 追加待ち
  phones: string[];   // 追加済み
  [key: string]: unknown;
}

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// ゆるめの電話番号チェック（10〜11桁 or ハイフン区切り）
const phoneRegex = /^(?:\d{10,11}|(?:\d{2,4}-){2}\d{3,4})$/;

export const ContactForm: React.FC = () => {
  const { t } = useI18n();

  const {
    values,
    errors,
    touched,
    isValid,
    isSubmitting,
    handleChange,
    handleBlur,
    handleSubmit,
    resetForm,
    setValue,
    appendToArrayField,
    removeFromArrayField,
  } = useForm<ContactFormData>({
    initialValues: {
      name: "",
      email: "",
      age: "",
      comment: "",
      phoneDraft: "",
      phones: [],
    },
    validationRules: {
      name: { required: true, minLength: 2, maxLength: 20 },
      email: { required: true, pattern: emailRegex },
      age: {
        required: true,
        custom: (value) => {
          const ageNum = Number.parseInt(value);
          if (Number.isNaN(ageNum)) return "数値を入力してください";
          if (ageNum < 0 || ageNum > 120) return "0-120の範囲で入力してください";
          return undefined;
        },
      },
      comment: { maxLength: 200 },
      phoneDraft: {
        custom: (v) => {
          const s = v.trim();
          if (!s) return undefined; // 未入力はOK
          if (!phoneRegex.test(s)) return "電話番号の形式が正しくありません";
          return undefined;
        },
      },
    },
    onSubmit: async (data) => {
      console.log("フォーム送信データ:", {
        name: data.name,
        email: data.email,
        age: data.age,
        comment: data.comment,
      });
      await new Promise((r) => setTimeout(r, 600));
      alert("フォームが正常に送信されました！");
      resetForm();
    },
    persistKey: "contact-form",
    validateOnChangeDebounceMs: 250,
  });

  // 送信失敗時に最初のエラー要素へフォーカス（a11y）
  const focusFirstError = () => {
    const firstError = document.querySelector('[aria-invalid="true"]') as HTMLElement | null;
    firstError?.focus();
  };

  const handleAddPhone = () => {
    const s = (values.phoneDraft as string).trim();
    if (!s) return;
    if (touched.phoneDraft && errors.phoneDraft) return;
    appendToArrayField("phones", s);
    setValue("phoneDraft", "");
  };

  return (
    <div className="contact-form">
      <h2 className="contact-form__title">{t("title")}</h2>

      <form
        role="form"
        aria-label={t("title")}
        onSubmit={async (e) => {
          const validBefore = isValid;
          await handleSubmit(e);
          if (!validBefore) focusFirstError();
        }}
        className="contact-form__form"
        noValidate
      >
        {/* 基本フィールド */}
        <InputField
          label={t("name")}
          name="name"
          value={values.name as string}
          error={errors.name as string}
          touched={touched.name}
          required
          placeholder={t("namePh")}
          onChange={handleChange("name")}
          onBlur={handleBlur("name")}
        />

        <InputField
          label={t("email")}
          name="email"
          type="email"
          value={values.email as string}
          error={errors.email as string}
          touched={touched.email}
          required
          placeholder={t("emailPh")}
          autoComplete="email"
          onChange={handleChange("email")}
          onBlur={handleBlur("email")}
        />

        <InputField
          label={t("age")}
          name="age"
          type="number"
          value={values.age as string}
          error={errors.age as string}
          touched={touched.age}
          required
          placeholder={t("agePh")}
          onChange={handleChange("age")}
          onBlur={handleBlur("age")}
        />

        {/* コメント（任意） */}
        <div className="input-field">
          <label htmlFor="field-comment" className="input-field__label">
            {t("comment")} <span className="input-field__optional">{t("optional")}</span>
          </label>

          <textarea
            id="field-comment"
            name="comment"
            value={values.comment as string}
            placeholder={t("commentPh")}
            onChange={handleChange("comment")}
            onBlur={handleBlur("comment")}
            className={`input-field__textarea ${
              touched.comment && errors.comment ? "input-field__textarea--error" : ""
            }`}
            rows={4}
            maxLength={200}
            aria-invalid={touched.comment && !!errors.comment}
            aria-describedby={touched.comment && errors.comment ? "field-comment-error" : undefined}
          />

          <div className="input-field__info">
            {/* テスト互換のため日本語表記のまま */}
            <span className="input-field__counter">
              {(values.comment as string).length}/200文字
            </span>
          </div>

          {touched.comment && errors.comment && (
            <div id="field-comment-error" className="input-field__error" role="alert" aria-live="polite">
              {errors.comment as string}
            </div>
          )}
        </div>

        {/* 追加：電話番号の動的追加/削除 */}
        <fieldset className="input-field">
          <legend className="input-field__label">
            {t("addPhoneLegend")} <span className="input-field__optional">{t("optional")}</span>
          </legend>

          <div className="input-field" style={{ marginTop: 8 }}>
            <InputField
              label="電話番号"
              name="phoneDraft"
              type="tel"
              value={values.phoneDraft as string}
              error={errors.phoneDraft as string}
              touched={touched.phoneDraft}
              placeholder={t("phonePh")}
              onChange={handleChange("phoneDraft")}
              onBlur={handleBlur("phoneDraft")}
            />
            <button
              type="button"
              className="btn btn--secondary"
              onClick={handleAddPhone}
              disabled={
                isSubmitting ||
                !(values.phoneDraft as string)?.trim() ||
                !!errors.phoneDraft
              }
              aria-label="電話番号を追加"
            >
              {t("addPhone")}
            </button>
          </div>

          {Array.isArray(values.phones) && values.phones.length > 0 && (
            <ul className="phone-list" style={{ marginTop: 8 }}>
              {values.phones.map((p, idx) => (
                <li key={`${p}-${idx}`} className="phone-list__item" style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <span>{p}</span>
                  <button
                    type="button"
                    className="btn btn--secondary"
                    onClick={() => removeFromArrayField("phones", idx)}
                    aria-label={`電話番号 ${p} を削除`}
                  >
                    {t("deletePhone")}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </fieldset>

        {/* アクション */}
        <div className="contact-form__actions">
          <button
            type="submit"
            disabled={!isValid || isSubmitting}
            className={`btn btn--primary ${!isValid || isSubmitting ? "btn--disabled" : ""}`}
          >
            {isSubmitting ? (
              <>
                <span className="btn__spinner" aria-hidden="true" />
                {t("submitting")}
              </>
            ) : (
              t("submit")
            )}
          </button>

          <button type="button" onClick={resetForm} className="btn btn--secondary" disabled={isSubmitting}>
            {t("reset")}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ContactForm;
