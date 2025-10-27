import type React from 'react'

// 【課題30】CheckboxFieldPropsインターフェース
type CheckboxFieldProps = {
  label: string
  name: string
  checked: boolean
  error?: string
  touched?: boolean
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  onBlur: () => void
}

// CheckboxField コンポーネント
export const CheckboxField: React.FC<CheckboxFieldProps> = ({
  label,
  name,
  checked,
  error,
  touched,
  onChange,
  onBlur,
}) => {
  const showError = touched && !!error

  return (
    <div className="form-field form-field--checkbox">
      <div className="checkbox-wrapper">
        {/* 課題31: checkbox input */}
        <input
          type="checkbox"
          id={name}
          name={name}
          checked={checked}
          onChange={onChange}
          onBlur={onBlur}
          className="checkbox-wrapper__input"
          aria-invalid={showError}
          aria-describedby={showError ? `${name}-error` : undefined}
        />

        {/* 課題32: ラベル */}
        <label htmlFor={name} className="checkbox-wrapper__label">
          {label}
        </label>
      </div>

      {showError && (
        <span id={`${name}-error`} className="form-field__error" role="alert">
          {error}
        </span>
      )}
    </div>
  )
}
