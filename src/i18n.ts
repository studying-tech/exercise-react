import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      ja: {
        translation: {
          formTitle: 'お問い合わせフォーム',
          labelName: 'お名前',
          labelEmail: 'メールアドレス',
          labelMessage: 'お問い合わせ内容', // ← こちらを残す場合
          submitButton: '送信',
          errorRequired: 'この項目は必須です',
          errorEmailFormat: '有効なメールアドレスを入力してください',
          appTitle: 'Reactフォームの例',
          appSubtitle: 'カスタムフックを活用した、再利用可能でアクセシブルなフォームの実装課題です。',
          featuresTitle: '主な機能',
          featureValidationTitle: 'バリデーション',
          featureValidationDesc: 'リアルタイムでフォーム入力を検証',
          featureA11yTitle: 'アクセシビリティ',
          featureA11yDesc: 'ARIA属性とキーボード操作に対応',
          featureTypesafeTitle: '型安全',
          featureTypesafeDesc: 'TypeScriptによる完全な型サポート',
          featureReusableTitle: '再利用可能',
          featureReusableDesc: 'カスタムフックとコンポーネント設計',
          placeholderName: '山田 太郎',
          placeholderEmail: 'example@email.com',
          placeholderMessage: 'お問い合わせ内容をご記入ください',
          labelSubject: '件名',
          labelCategory: 'カテゴリー',
          // labelMessage: 'メッセージ', // ← こちらを削除
          labelSkills: 'スキル（任意）',
          placeholderSkill: '例: React, TypeScript',
          labelSubscribe: 'メールマガジンを購読する',
          submitButtonSubmitting: '送信中...',
          resetButton: 'リセット',
          alertSuccess: '送信が完了しました！ありがとうございます。',
          categoryOptionGeneral: '一般的な質問',
          categoryOptionTechnical: '技術的な質問',
          categoryOptionBilling: '請求に関する質問',
          categoryOptionOther: 'その他',
          subjectOptionInquiry: 'お問い合わせ',
          subjectOptionFeedback: 'フィードバック',
          subjectOptionSupport: 'サポート'
        }
      },
      
      en: {
        translation: {
          formTitle: 'Contact Form',
          labelName: 'Name',
          labelEmail: 'Email Address',
          labelMessage: 'Message', // ← こちらを残す
          submitButton: 'Submit',
          errorRequired: 'This field is required',
          errorEmailFormat: 'Please enter a valid email address',
          appTitle: 'React Form Example',
          appSubtitle: 'This is a task to implement a reusable and accessible form using custom hooks.',
          featuresTitle: 'Main Features',
          featureValidationTitle: 'Validation',
          featureValidationDesc: 'Validate form input in real-time',
          featureA11yTitle: 'Accessibility',
          featureA11yDesc: 'Supports ARIA attributes and keyboard navigation',
          featureTypesafeTitle: 'Type-Safe',
          featureTypesafeDesc: 'Full type support with TypeScript',
          featureReusableTitle: 'Reusable',
          featureReusableDesc: 'Custom hooks and component design',
          placeholderName: 'Taro Yamada',
          placeholderEmail: 'example@email.com',
          placeholderMessage: 'Please enter your message here',
          labelSubject: 'Subject',
          labelCategory: 'Category',
          // labelMessage: 'Message', // ← こちらを削除
          labelSkills: 'Skills (Optional)',
          placeholderSkill: 'e.g. React, TypeScript',
          labelSubscribe: 'Subscribe to newsletter',
          submitButtonSubmitting: 'Submitting...',
          resetButton: 'Reset',
          alertSuccess: 'Your message has been sent successfully!',
          categoryOptionGeneral: 'General Inquiry',
          categoryOptionTechnical: 'Technical Question',
          categoryOptionBilling: 'Billing Question',
          categoryOptionOther: 'Other',
          subjectOptionInquiry: 'Inquiry',
          subjectOptionFeedback: 'Feedback',
          subjectOptionSupport: 'Support'
        }
      }
    },
    fallbackLng: 'en',
    debug: true,
    interpolation: {
      escapeValue: false,
    }
  });

export default i18n;