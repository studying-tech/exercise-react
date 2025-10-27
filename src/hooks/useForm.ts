import { type ChangeEvent, useCallback, useState, useMemo, useEffect } from 'react'; // ★ useEffect をインポート
import { debounce } from 'lodash-es' // ★ 1. lodash-esからdebounceをインポートします

// バリデーションルールの型定義
interface ValidationRule {
  required?: boolean
  minLength?: number
  maxLength?: number
  pattern?: RegExp
  custom?: (value: any) => string | undefined
}

type ValidationRules<T> = {
  [K in keyof T]?: ValidationRule
}

// useFormフックのオプション
interface UseFormOptions<T> {
  initialValues: T
  validationRules?: ValidationRules<T>
  onSubmit: (values: T) => void | Promise<void>
  storageKey?: string; // ★ ここを追加
}

// 【課題1】useFormフックを実装してください
// 要件:
// - ジェネリクスTを使用（T extends Record<string, any>）
// - values、errors、touched、isSubmittingの状態を管理
// - 各種ハンドラーとユーティリティ関数を返す
export function useForm<T extends Record<string, any>>({
  initialValues,
  validationRules,
  onSubmit,
   storageKey, // ★ 2. 引数で storageKey を受け取る
}: UseFormOptions<T>) {

   const getInitialValues = (): T => {
    if (!storageKey) {
      return initialValues;
    }
    try {
      const storedValues = localStorage.getItem(storageKey);
      if (storedValues) {
        return JSON.parse(storedValues);
      }
    } catch (error) {
      console.error('Failed to parse values from localStorage', error);
      localStorage.removeItem(storageKey); // 壊れたデータを削除
    }
    return initialValues;
  };

  // 【課題2】フォームの状態を管理するuseStateを実装してください
  // 要件:
  // - values: T型
  // - errors: Partial<Record<keyof T, string>>型
  // - touched: Partial<Record<keyof T, boolean>>型
  // - isSubmitting: boolean型
  const [values, setValues] = useState<T>(getInitialValues());
  const [errors, setErrors] = useState<Partial<Record<keyof T, string>>>({})
  const [touched, setTouched] = useState<Partial<Record<keyof T, boolean>>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (storageKey) {
      try {
        localStorage.setItem(storageKey, JSON.stringify(values));
      } catch (error) {
        console.error('Failed to save values to localStorage', error);
      }
    }
  }, [values, storageKey]);

  // 【課題3】単一フィールドのバリデーション関数を実装してください
  // 要件:
  // - フィールド名と値を受け取る
  // - バリデーションルールに基づいてエラーメッセージを返す
  // - エラーがない場合はundefinedを返す
  const validateField = useCallback(
    (name: keyof T, value: any): string | undefined => {
      const rules = validationRules?.[name]
      if (!rules) return undefined

      // 【課題4】必須チェックを実装してください (修正版)
if (rules.required) {
  let isEmpty = false;
  if (typeof value === 'string') {
    isEmpty = value.trim() === '';
  } else if (typeof value === 'boolean') {
    isEmpty = value === false; // チェックボックスはfalseなら空とみなす
  } else if (value === null || value === undefined) {
    isEmpty = true;
  } else if (Array.isArray(value)) {
    isEmpty = value.length === 0;
  }

  if (isEmpty) {
    return 'このフィールドは必須です。';
  }
}

      // 【課題5】最小文字数チェックを実装してください
      // 要件:
      // - rules.minLengthが指定されている場合
      // - 文字列の長さをチェック
      if (rules.minLength && typeof value === 'string') {
        if (value.length < rules.minLength) {
          return `${rules.minLength}文字以上で入力してください。`
        }
      }

      // 【課題6】最大文字数チェックを実装してください
      // 要件:
      // - rules.maxLengthが指定されている場合
      // - 文字列の長さをチェック
      if (rules.maxLength && typeof value === 'string') {
        if (value.length > rules.maxLength) {
          return `${rules.maxLength}文字以下で入力してください。`
        }
      }

      // 【課題7】パターンマッチングチェックを実装してください
      // 要件:
      // - rules.patternが指定されている場合
      // - 正規表現でチェック
      if (rules.pattern && typeof value === 'string') {
        if (!rules.pattern.test(value)) {
          return '入力形式が正しくありません。' // 例: '有効なメールアドレスを入力してください。'
        }
      }

      // 【課題8】カスタムバリデーションを実装してください
      // 要件:
      // - rules.custom関数が指定されている場合
      // - custom関数を実行して結果を返す
      if (rules.custom) {
        const customError = rules.custom(value)
        if (customError) {
          return customError
        }
      }

      return undefined
    },
    [validationRules],
  )

  // ▼▼▼ ★ ここから追加 ★ ▼▼▼
  // デバウンス化されたバリデーション関数を作成
  const debouncedValidate = useMemo(() => {
    return debounce((name: keyof T, value: any) => {
      const error = validateField(name, value)
      setErrors((prev) => ({
        ...prev,
        [name]: error,
      }))
    }, 500) // 500ms遅延
  }, [validateField])
  // ▲▲▲ ★ ここまで追加 ★ ▲▲▲

  // 【課題9】全フィールドのバリデーション関数を実装してください
  // 要件:
  // - すべてのフィールドをループしてvalidateFieldを実行
  // - エラーがあるフィールドのみを含むオブジェクトを返す
  const validateForm = useCallback((): Partial<Record<keyof T, string>> => {
    const newErrors: Partial<Record<keyof T, string>> = {}

    for (const key in values) {
      // valuesに存在しないキーはスキップ（プロトタイプ汚染対策）
      if (Object.prototype.hasOwnProperty.call(values, key)) {
        const error = validateField(key, values[key])
        if (error) {
          newErrors[key] = error
        }
      }
    }

    return newErrors
  }, [values, validateField])

  // 【課題10】onChange ハンドラーを実装してください
  // 要件:
  // - input要素のname属性からフィールド名を取得
  // - 値を更新
  // - touchedの場合はバリデーションを実行
  const handleChange = useCallback(
    (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      const { name, value, type } = e.target
      const fieldName = name as keyof T

      // 【課題11】チェックボックスの値処理を実装してください
      // 要件:
      // - typeが'checkbox'の場合はchecked属性を使用
      // - それ以外はvalueを使用
      let fieldValue: any
      if (type === 'checkbox') {
        fieldValue = (e.target as HTMLInputElement).checked // checked属性を使用
      } else {
        fieldValue = value // valueを使用
      }

      // 値を更新
      setValues((prev) => ({
        ...prev,
        [fieldName]: fieldValue,
      }))

      // 【課題12】touchedフィールドのバリデーションを実装してください
      // 要件:
      // - touched[fieldName]がtrueの場合のみバリデーション
      // - エラーを更新
      if (touched[fieldName]) {
        // ▼▼▼ ★ 以前のコードを削除（またはコメントアウト） ★ ▼▼▼
        // const error = validateField(fieldName, fieldValue)
        // setErrors((prev) => ({
        //   ...prev,
        //   [fieldName]: error,
        // }))
        // ▲▲▲ ★ ここまで削除 ★ ▲▲▲

        // ▼▼▼ ★ 代わりにこの1行を追加 ★ ▼▼▼
        debouncedValidate(fieldName, fieldValue)
        // ▲▲▲ ★ 追加終わり ★ ▲▲▲
      }
    },
    [touched, debouncedValidate], 
  )
  
  // 【課題13】onBlur ハンドラーを実装してください
  // 要件:
  // - フィールドをtouchedに設定
  // - バリデーションを実行してエラーを更新
  const handleBlur = useCallback(
    (name: keyof T) => {
      setTouched((prev) => ({
        ...prev,
        [name]: true,
      }))

      const error = validateField(name, values[name])
      setErrors((prev) => ({
        ...prev,
        [name]: error,
      }))
    },
    [values, validateField],
  )

  // 【課題14】フォーム送信ハンドラーを実装してください
  // 要件:
  // - デフォルトの送信動作を防ぐ
  // - 全フィールドのバリデーション
  // - エラーがない場合のみonSubmitを実行
  // - isSubmittingの状態管理
  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault() // デフォルトの送信動作を防ぐ
      setIsSubmitting(true) // 送信状態を開始

      const formErrors = validateForm()
      setErrors(formErrors) // 全エラーを更新

      if (Object.keys(formErrors).length > 0) {
        setIsSubmitting(false) // エラーがある場合は送信状態を終了
        return
      }

      // エラーがない場合のみonSubmitを実行
      try {
        await onSubmit(values)
        // 必要であれば、フォーム送信成功後にフォームをリセットすることも検討
        // resetForm();
      } catch (error) {
        console.error('フォーム送信エラー:', error)
        // ユーザーにエラーを通知する処理
      } finally {
        setIsSubmitting(false) // 成功・失敗に関わらず送信状態を終了
      }
    },
    [validateForm, values, onSubmit],
  )

  // 【課題15】フォームリセット関数を実装してください
  // 要件:
  // - すべての状態を初期値に戻す
   const resetForm = useCallback(() => {
    setValues(initialValues);
    setErrors({});
    setTouched({});
    setIsSubmitting(false);
    if (storageKey) {
      localStorage.removeItem(storageKey); // 保存データを削除
    }
  }, [initialValues, storageKey]); // 依存配列にstorageKeyを追加

  // 【課題16】特定フィールドの値設定関数を実装してください
  // 要件:
  // - フィールド名と値を受け取る
  // - 値を更新
  // - touchedの場合はバリデーション
  const setFieldValue = useCallback(
    (name: keyof T, value: any) => {
      setValues((prev) => ({
        ...prev,
        [name]: value,
      }))

      if (touched[name]) {
        const error = validateField(name, value)
        setErrors((prev) => ({
          ...prev,
          [name]: error,
        }))
      }
    },
    [touched, validateField],
  )

  // 【課題17】特定フィールドのエラー設定関数を実装してください
  // 要件:
  // - フィールド名とエラーメッセージを受け取る
  // - エラーを更新
  const setFieldError = useCallback((name: keyof T, error: string | undefined) => {
    setErrors((prev) => ({
      ...prev,
      [name]: error,
    }))
  }, []) // setErrorsは安定した参照なので依存配列は空でOK

  // フォームの有効性チェック (useMemoで計算を効率化)
const isValid = useMemo(() => {
  // 1. エラーオブジェクトに、実際の "エラーメッセージ"（undefinedではない値）が1つでもあれば、無効
  const hasActiveErrors = Object.values(errors).some(error => error !== undefined);
  if (hasActiveErrors) {
    return false;
  }

  // 2. バリデーションルールがある必須フィールドが未入力でないかチェック
  if (validationRules) {
    for (const fieldName in validationRules) {
      const rule = validationRules[fieldName as keyof T];
      if (rule?.required) {
        const value = values[fieldName as keyof T];
        let isEmpty = false;
        if (typeof value === 'string') isEmpty = value.trim() === '';
        else if (value === null || value === undefined) isEmpty = true;
        // 注意: requiredなチェックボックスは`true`であることを期待するため、`value === false`はここではチェックしない
        // （チェックボックスの必須バリデーションはvalidateFieldに任せる）

        if (isEmpty) {
          return false;
        }
      }
    }
  }

  // すべてのチェックをパスすれば、有効
  return true;
}, [values, errors, validationRules]);

  return {
    values,
    errors,
    touched,
    isSubmitting,
    isValid,
    handleChange,
    handleBlur,
    handleSubmit,
    resetForm,
    setFieldValue,
    setFieldError,
    setValues, 
  }
}