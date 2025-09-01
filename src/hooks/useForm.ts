// src/hooks/useForm.ts
import {
  type ChangeEvent,
  type FormEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

interface ValidationRule {
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  pattern?: RegExp;
  custom?: (value: string) => string | undefined;
}

type Messages = {
  required: string;
  minLength: (n: number) => string;
  maxLength: (n: number) => string;
  pattern: string;
};

const defaultMessages: Messages = {
  required: "この項目は必須です",
  minLength: (n) => `${n}文字以上で入力してください`,
  maxLength: (n) => `${n}文字以内で入力してください`,
  pattern: "形式が正しくありません",
};

interface FormConfig<T extends Record<string, unknown>> {
  initialValues: T;
  validationRules?: Partial<Record<keyof T, ValidationRule>>;
  onSubmit?: (values: T) => void | Promise<void>;
  /** 追加課題オプション：入力内容を localStorage に保存/復元 */
  persistKey?: string;
  /** 入力中のエラー表示を遅らせる（ミリ秒） */
  validateOnChangeDebounceMs?: number;
  /** バリデーション文言の上書き（i18n 用） */
  messages?: Partial<Messages>;
}

interface UseFormReturn<T extends Record<string, unknown>> {
  values: T;
  errors: Partial<Record<keyof T, string>>;
  touched: Partial<Record<keyof T, boolean>>;
  isValid: boolean;
  isSubmitting: boolean;
  handleChange: (
    name: keyof T,
  ) => (
    event: ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => void;
  handleBlur: (name: keyof T) => () => void;
  setValue: (name: keyof T, value: string) => void;
  setError: (name: keyof T, error: string) => void;
  resetForm: () => void;
  handleSubmit: (event?: FormEvent) => Promise<void>;
  validateField: (name: keyof T) => string | undefined;
  validateForm: () => boolean;

  /** 追加課題：動的フィールド操作API */
  addField: (name: keyof T, initial: unknown) => void;
  removeField: (name: keyof T) => void;
  appendToArrayField: (name: keyof T, value: unknown) => void;
  removeFromArrayField: (name: keyof T, index: number) => void;
}

/** 入力値の取り出し（checkbox, select[multiple], それ以外） */
function getInputValue(
  e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
): unknown {
  const el = e.target as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

  if ((el as HTMLInputElement).type === "checkbox") {
    return (el as HTMLInputElement).checked; // true/false
  }
  if (el instanceof HTMLSelectElement && el.multiple) {
    return Array.from(el.selectedOptions).map((o) => o.value); // string[]
  }
  return el.value; // string
}

export function useForm<T extends Record<string, unknown>>({
  initialValues,
  validationRules = {},
  onSubmit,
  persistKey,
  validateOnChangeDebounceMs = 0,
  messages: overrideMessages,
}: FormConfig<T>): UseFormReturn<T> {
  const [values, setValues] = useState<T>(initialValues);
  const [errors, setErrors] = useState<Partial<Record<keyof T, string>>>({});
  const [touched, setTouched] = useState<Partial<Record<keyof T, boolean>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const messages = useMemo<Messages>(
    () => ({ ...defaultMessages, ...overrideMessages }),
    [overrideMessages],
  );

  /** 復元完了フラグ：完了までは保存をスキップして上書き事故を防ぐ */
  const restoredRef = useRef(false);
  /** フィールドごとのデバウンスタイマ */
  const timersRef = useRef<Map<keyof T, number>>(new Map());

  // ---- localStorage 復元（初回のみ）----
  useEffect(() => {
    if (!persistKey) return;
    try {
      const raw = localStorage.getItem(persistKey);
      console.log('🔍 localStorage check:', persistKey, raw);
      if (raw) {
        const parsed = JSON.parse(raw) as { values: Partial<T>; touched: Partial<Record<keyof T, boolean>> };
        console.log('📥 localStorage restored:', parsed);
        if (parsed.values) {
          setValues((prev) => {
            // 新しいフィールドがある場合、初期値を保持
            const newValues = { ...prev, ...parsed.values };
            console.log('🔄 Setting values:', { prev, newValues });
            return newValues;
          });
        }
        if (parsed.touched) {
          setTouched((prev) => {
            const newTouched = { ...prev, ...parsed.touched };
            console.log('🔄 Setting touched:', { prev, newTouched });
            return newTouched;
          });
        }
      }
    } catch {
      // 何もしない（ストレージが使えない環境対策）
    }
    restoredRef.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [persistKey]);

  // ---- localStorage 保存（復元が終わってから）----
  useEffect(() => {
    if (!persistKey) return;
    if (!restoredRef.current) return;
    
    // 前回保存したデータと同じ場合は保存しない（無限ループ防止）
    const currentData = JSON.stringify({ values, touched });
    const lastSavedData = localStorage.getItem(persistKey);
    if (lastSavedData === currentData) {
      return;
    }
    
    // 空の値は保存しない（初期状態の保存を防ぐ）
    const hasValues = Object.values(values).some(v => {
      if (Array.isArray(v)) return v.length > 0;
      return v !== "" && v !== null && v !== undefined;
    });
    if (!hasValues) {
      console.log('⏭️ Skipping save - no values to save');
      return;
    }
    
    try {
      const data = { values, touched };
      localStorage.setItem(persistKey, JSON.stringify(data));
      console.log('💾 localStorage saved:', persistKey, data);
      console.log('🔍 Current values:', values);
      console.log('🔍 Current touched:', touched);
    } catch {
      // 何もしない
    }
  }, [persistKey, values, touched]);

  // ---- バリデーション共通処理 ----
  const runValidation = useCallback(
    (name: keyof T, raw: unknown): string | undefined => {
      const rule = validationRules[name];
      if (!rule) return undefined;

      const v = (raw ?? "") as string;

      if (rule.required && !v.trim()) return messages.required;
      if (rule.minLength !== undefined && v.length < rule.minLength)
        return messages.minLength(rule.minLength);
      if (rule.maxLength !== undefined && v.length > rule.maxLength)
        return messages.maxLength(rule.maxLength);
      if (rule.pattern && v && !rule.pattern.test(v)) return messages.pattern;
      if (rule.custom) {
        const msg = rule.custom(v);
        if (msg) return msg;
      }
      return undefined;
    },
    [validationRules, messages],
  );

  // ---- 単項目検証 ----
  const validateField = useCallback(
    (name: keyof T): string | undefined => {
      const err = runValidation(name, values[name]);
      setErrors((prev) => ({ ...prev, [name]: err }));
      return err;
    },
    [runValidation, values],
  );

  // ---- 全体検証 ----
  const validateForm = useCallback((): boolean => {
    const next: Partial<Record<keyof T, string>> = {};
    (Object.keys(values) as Array<keyof T>).forEach((name) => {
      const err = runValidation(name, values[name]);
      if (err) next[name] = err;
    });
    setErrors(next);
    return Object.keys(next).length === 0;
  }, [runValidation, values]);

  // ---- 入力時の処理（デバウンス対応）----
  const handleChange =
    (name: keyof T) =>
    (
      event: ChangeEvent<
        HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
      >,
    ) => {
      const nextVal = getInputValue(event) as unknown as T[keyof T];
      setValues((prev) => ({ ...prev, [name]: nextVal }));
      setTouched((prev) => ({ ...prev, [name]: true }));

      const applyError = () => {
        const err = runValidation(name, nextVal);
        setErrors((prev) => ({ ...prev, [name]: err }));
      };

      if (validateOnChangeDebounceMs > 0) {
        const timers = timersRef.current;
        const old = timers.get(name);
        if (old) window.clearTimeout(old);
        const id = window.setTimeout(applyError, validateOnChangeDebounceMs);
        timers.set(name, id);
      } else {
        applyError();
      }
    };

  // ---- フォーカスアウト時 ----
  const handleBlur = useCallback(
    (name: keyof T) => () => {
      setTouched((prev) => ({ ...prev, [name]: true }));
      validateField(name);
    },
    [validateField],
  );

  // ---- 値を直接セット ----
  const setValue = useCallback(
    (name: keyof T, value: string) => {
      setValues((prev) => ({ ...prev, [name]: value as T[keyof T] }));
      const err = runValidation(name, value);
      setErrors((prev) => ({ ...prev, [name]: err }));
      setTouched((prev) => ({ ...prev, [name]: true }));
    },
    [runValidation],
  );

  // ---- エラーを直接セット ----
  const setError = useCallback((name: keyof T, error: string) => {
    setErrors((prev) => ({ ...prev, [name]: error }));
    setTouched((prev) => ({ ...prev, [name]: true }));
  }, []);

  // ---- リセット ----
  const resetForm = useCallback(() => {
    setValues(initialValues);
    setErrors({});
    setTouched({});
    setIsSubmitting(false);
    // デバウンスタイマの掃除
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current.clear();
    
    // localStorageからも削除
    if (persistKey) {
      try {
        localStorage.removeItem(persistKey);
      } catch {
        // 何もしない
      }
    }
  }, [initialValues, persistKey]);

  // ---- isValid（errorsが空 かつ requiredが満たされている）----
  const isValid = useMemo(() => {
    const noFieldErrors = Object.values(errors).every((e) => !e);
    if (!noFieldErrors) return false;
    for (const key in validationRules) {
      const name = key as keyof T;
      const rule = validationRules[name];
      if (rule?.required) {
        const v = (values[name] ?? "") as string;
        if (!v.trim()) return false;
      }
    }
    return true;
  }, [errors, values, validationRules]);

  // ---- 送信 ----
  const handleSubmit = useCallback(
    async (event?: FormEvent) => {
      event?.preventDefault();
      const ok = validateForm();
      if (!ok) return;
      if (!onSubmit) return;

      setIsSubmitting(true);
      try {
        await onSubmit(values);
      } catch (err) {
        // テストでも確認されるログ
        console.error("Form submission error:", err);
      } finally {
        setIsSubmitting(false);
      }
    },
    [validateForm, onSubmit, values],
  );

  // ---- 動的フィールドAPI（追加課題向け）----
  const addField = useCallback(
    (name: keyof T, initial: unknown) => {
      setValues((prev) => ({ ...prev, [name]: initial as T[keyof T] }));
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
      setTouched((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    },
    [],
  );

  const removeField = useCallback((name: keyof T) => {
    setValues((prev) => {
      const next = { ...prev } as Record<string, unknown>;
      delete next[name as string];
      return next as T;
    });
    setErrors((prev) => {
      const next = { ...prev };
      delete next[name];
      return next;
    });
    setTouched((prev) => {
      const next = { ...prev };
      delete next[name];
      return next;
    });
  }, []);

  const appendToArrayField = useCallback((name: keyof T, value: unknown) => {
    setValues((prev) => {
      const cur = (prev[name] as unknown[]) ?? [];
      const nextArr = [...cur, value];
      return { ...prev, [name]: nextArr } as T;
    });
  }, []);

  const removeFromArrayField = useCallback((name: keyof T, index: number) => {
    setValues((prev) => {
      const cur = ((prev[name] as unknown[]) ?? []).slice();
      if (index >= 0 && index < cur.length) cur.splice(index, 1);
      return { ...prev, [name]: cur } as T;
    });
  }, []);

  return {
    values,
    errors,
    touched,
    isValid,
    isSubmitting,
    handleChange,
    handleBlur,
    setValue,
    setError,
    resetForm,
    handleSubmit,
    validateField,
    validateForm,
    addField,
    removeField,
    appendToArrayField,
    removeFromArrayField,
  };
}
