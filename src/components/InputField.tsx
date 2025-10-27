import React from 'react';

// 【課題18】InputFieldPropsインターフェース
type InputFieldProps = {
  label: string
  name: string
  type?: 'text' | 'email' | 'password' | 'tel' | 'number'
  value: string | number
  error?: string
  touched?: boolean
  required?: boolean
  placeholder?: string
  disabled?: boolean
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  onBlur: () => void
}

// 【課題19】InputFieldコンポーネント
export const InputField: React.FC<InputFieldProps> = React.memo(({
  label,
  name,
  type = 'text',
  value,
  error,
  touched,
  required,
  placeholder,
  disabled,
  onChange,
  onBlur,
}) => {
  // 【課題20】エラー表示条件
  const showError = touched && !!error

  return (
    // 修正: form-field -> input-field
    <div className="input-field">
      {/* 【課題21】ラベル */}
      {/* 修正: form-field__label -> input-field__label */}
      <label htmlFor={name} className="input-field__label">
        {label}
        {/* 修正: form-field__required -> input-field__required */}
        {required && <span className="input-field__required">*</span>}
      </label>

      {/* 【課題22】input要素 */}
      <input
        id={name}
        name={name}
        type={type}
        value={value}
        placeholder={placeholder}
        disabled={disabled}
        onChange={onChange}
        onBlur={onBlur}
        // 修正: form-field__input と エラー時クラス
        className={`input-field__input ${showError ? 'input-field__input--error' : ''}`}
        aria-invalid={showError}
        aria-describedby={showError ? `${name}-error` : undefined}
      />

      {/* 【課題23】エラーメッセージ */}
      {showError && (
        // 修正: form-field__error -> input-field__error
        <span id={`${name}-error`} className="input-field__error" role="alert">
          {error}
        </span>
      )}
    </div>
  )
})

InputField.displayName = 'InputField'