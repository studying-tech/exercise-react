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
		// 修正: form-field form-field--checkbox -> checkbox-field
		<div className="checkbox-field">
			{/* 修正: checkbox-wrapper -> checkbox-field__wrapper */}
			<div className="checkbox-field__wrapper">
				{/* 課題31: checkbox input */}
				<input
					type="checkbox"
					id={name}
					name={name}
					checked={checked}
					onChange={onChange}
					onBlur={onBlur}
					// 修正: checkbox-wrapper__input -> checkbox-field__input
					className="checkbox-field__input"
					aria-invalid={showError}
					aria-describedby={showError ? `${name}-error` : undefined}
				/>

				{/* 課題32: ラベル */}
				{/* 修正: checkbox-wrapper__label -> checkbox-field__label */}
				<label htmlFor={name} className="checkbox-field__label">
					<span className="checkbox-field__checkmark" aria-hidden="true" />
					<span className="checkbox-field__text">{label}</span>
				</label>
			</div>

			{showError && (
				// 修正: form-field__error -> checkbox-field__error
				<span id={`${name}-error`} className="checkbox-field__error" role="alert">
					{error}
				</span>
			)}
		</div>
	)
}