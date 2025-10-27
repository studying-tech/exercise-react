import type React from 'react'

// 【課題33】RadioOptionインターフェース
type RadioOption = {
  value: string
  label: string
}

// 【課題34】RadioGroupPropsインターフェース
type RadioGroupProps = {
  label: string
  name: string
  value: string
  options: RadioOption[]
  error?: string
  touched?: boolean
  required?: boolean
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  onBlur: () => void
}

export const RadioGroup: React.FC<RadioGroupProps> = ({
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
  const showError = touched && !!error

  return (
    <div className="form-field">
      {/* 課題35: fieldset */}
      <fieldset
        className="radio-group"
        role="radiogroup"
        aria-invalid={showError}
        aria-describedby={showError ? `${name}-error` : undefined}
      >
        {/* 課題36: legend */}
        <legend className="radio-group__label">
          {label}
          {required && <span className="form-field__required">*</span>}
        </legend>

        {/* 課題37〜40: ラジオボタン */}
        {options.map((option, index) => {
          const radioId = `${name}-${index}` // 課題38

          return (
            <div key={option.value} className="radio-option">
              <input
                type="radio"
                id={radioId}
                name={name}
                value={option.value}
                checked={value === option.value}
                onChange={onChange}
                onBlur={onBlur}
                className="radio-option__input"
              />
              <label htmlFor={radioId} className="radio-option__label">
                {option.label}
              </label>
            </div>
          )
        })}
      </fieldset>

      {showError && (
        <span id={`${name}-error`} className="form-field__error" role="alert">
          {error}
        </span>
      )}
    </div>
  )
}
