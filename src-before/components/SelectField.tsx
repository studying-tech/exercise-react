import type React from 'react'

// 【課題24】SelectOptionインターフェースを定義してください
type SelectOption = {
  value: string
  label: string
}

// 【課題25】SelectFieldPropsインターフェースを定義してください
type SelectFieldProps = {
  label: string
  name: string
  value: string
  options: SelectOption[]
  error?: string
  touched?: boolean
  required?: boolean
  onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void
  onBlur: () => void
}

// SelectField コンポーネント
export const SelectField: React.FC<SelectFieldProps> = ({
  label,
  name,
  value,
  options,
  error,
  touched,
  required,
  onChange,
  onBlur,
}) => {
  const showError = touched && error

  return (
    <div className="form-field">
      {/* 課題26: ラベル */}
      <label htmlFor={name} className="form-field__label">
        {label}
        {required && <span className="form-field__required">*</span>}
      </label>

      {/* 課題27〜29: select要素とオプション */}
      <select
  id={name}
  name={name}
  value={value}
  onChange={onChange}
  onBlur={onBlur}
  className={`form-field__select ${showError ? 'select--error' : ''}`}
  aria-invalid={showError ? 'true' : 'false'}
  aria-describedby={showError ? `${name}-error` : undefined}
>

        {/* 課題28: デフォルトオプション */}
        <option value="">選択してください</option>

        {/* 課題29: optionsリスト */}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>

      {showError && (
        <span id={`${name}-error`} className="form-field__error" role="alert">
          {error}
        </span>
      )}
    </div>
  )
}
