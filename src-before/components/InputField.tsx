import type React from 'react'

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
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  onBlur: () => void
}

// 【課題19】InputFieldコンポーネント
export const InputField: React.FC<InputFieldProps> = ({
  label,
  name,
  type = 'text',
  value,
  error,
  touched,
  required,
  placeholder,
  onChange,
  onBlur,
}) => {
  // 【課題20】エラー表示条件
  const showError = touched && !!error

  return (
    <div className="form-field">
      {/* 【課題21】ラベル */}
      <label htmlFor={name} className="form-field__label">
        {label}
        {required && <span className="form-field__required">*</span>}
      </label>

      {/* 【課題22】input要素 */}
      <input
        id={name}
        name={name}
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={onChange}
        onBlur={onBlur}
        className={`form-field__input ${showError ? 'input--error' : ''}`}
        aria-invalid={showError}
        aria-describedby={showError ? `${name}-error` : undefined}
      />

      {/* 【課題23】エラーメッセージ */}
      {showError && (
        <span id={`${name}-error`} className="form-field__error" role="alert">
          {error}
        </span>
      )}
    </div>
  )
}
