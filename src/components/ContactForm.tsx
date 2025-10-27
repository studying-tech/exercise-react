import type React from 'react'
import { useForm } from '../hooks/useForm'
import { CheckboxField } from './CheckboxField'
import { InputField } from './InputField'
import { RadioGroup } from './RadioGroup'
import { SelectField } from './SelectField'
import { useTranslation } from 'react-i18next' // ★ 1. useTranslationをインポート

type FormData = {
	name: string
	email: string
	subject: string
	category: string
	message: string
	subscribe: boolean
	skills: string[]
}

export const ContactForm: React.FC = () => {
	// ★ 2. useTranslationフックを呼び出す
	const { t } = useTranslation();

	const initialValues: FormData = {
		name: '',
		email: '',
		subject: '',
		category: '',
		message: '',
		subscribe: false,
		skills: [''],
	}

	const validationRules = {
		name: { required: 'errorRequired', minLength: 2, maxLength: 50 }, // ★ エラーキーを直接指定
		email: { required: 'errorRequired', pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, patternError: 'errorEmailFormat' }, // ★ エラーキーを直接指定
		subject: { required: 'errorRequired' }, // ★ エラーキーを直接指定
		message: { required: 'errorRequired', minLength: 10, maxLength: 500 }, // ★ エラーキーを直接指定
	}

	const handleFormSubmit = async (formData: FormData) => {
		console.log('Form submitted:', formData)
		await new Promise((resolve) => setTimeout(resolve, 1000))
		alert(t('alertSuccess')); // ★ 3. アラート文を翻訳
		resetForm()
	}

	const {
		values,
		errors,
		touched,
		isSubmitting,
		isValid,
		handleChange,
		handleBlur,
		handleSubmit,
		resetForm,
		setValues,
	} = useForm<FormData>({
		initialValues,
		validationRules,
		onSubmit: handleFormSubmit,
		storageKey: 'contactForm',
	})

	// ★ 4. 選択肢もt()を使って多言語化
	const categoryOptions = [
		{ value: 'general', label: t('categoryOptionGeneral') },
		{ value: 'technical', label: t('categoryOptionTechnical') },
		{ value: 'billing', label: t('categoryOptionBilling') },
		{ value: 'other', label: t('categoryOptionOther') },
	]
	const subjectOptions = [
		{ value: 'inquiry', label: t('subjectOptionInquiry') },
		{ value: 'feedback', label: t('subjectOptionFeedback') },
		{ value: 'support', label: t('subjectOptionSupport') },
	]

	const handleSkillChange = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
		const newSkills = [...values.skills]
		newSkills[index] = e.target.value
		setValues({
			...values,
			skills: newSkills,
		})
	}

	const addSkillField = () => {
		setValues({
			...values,
			skills: [...values.skills, ''],
		})
	}

	const removeSkillField = (index: number) => {
		if (values.skills.length <= 1) {
			return
		}
		const newSkills = values.skills.filter((_, i) => i !== index)
		setValues({
			...values,
			skills: newSkills,
		})
	}
	
	return (
		// ★ 5. すべてのUIテキストをt()で置き換え
		<form onSubmit={handleSubmit} className='contact-form' noValidate>
			<h2>{t('formTitle')}</h2>

			<InputField
				label={t('labelName')}
				name='name'
				autocomplete='name'
				value={values.name}
				error={errors.name ? t(errors.name) : undefined} // ★ エラーメッセージを翻訳
				touched={touched.name}
				required
				placeholder={t('placeholderName')}
				onChange={handleChange}
				onBlur={() => handleBlur('name')}
			/>

			<InputField
				label={t('labelEmail')}
				name='email'
				type='email'
				autocomplete='email'
				value={values.email}
				error={errors.email ? t(errors.email) : undefined} // ★ エラーメッセージを翻訳
				touched={touched.email}
				required
				placeholder={t('placeholderEmail')}
				onChange={handleChange}
				onBlur={() => handleBlur('email')}
			/>

			<RadioGroup
				label={t('labelSubject')}
				name='subject'
				value={values.subject}
				options={subjectOptions}
				error={errors.subject ? t(errors.subject) : undefined} // ★ エラーメッセージを翻訳
				touched={touched.subject}
				required
				onChange={handleChange}
				onBlur={() => handleBlur('subject')}
			/>

			<SelectField
				label={t('labelCategory')}
				name='category'
				value={values.category}
				options={categoryOptions}
				error={errors.category}
				touched={touched.category}
				onChange={handleChange}
				onBlur={() => handleBlur('category')}
			/>

			<div className='input-field'>
				<label htmlFor='message' className='input-field__label'>
					{t('labelMessage')}
					<span className='input-field__required'>*</span>
				</label>
				<textarea
					id='message'
					name='message'
					value={values.message}
					onChange={handleChange}
					onBlur={() => handleBlur('message')}
					className={`input-field__textarea ${
						touched.message && errors.message ? 'input-field__textarea--error' : ''
					}`}
					rows={5}
					placeholder={t('placeholderMessage')}
					aria-invalid={touched.message && !!errors.message}
					aria-describedby={touched.message && errors.message ? 'message-error' : undefined}
				/>
				{touched.message && errors.message && (
					<span id='message-error' className='input-field__error' role='alert'>
						{t(errors.message)} 
					</span>
				)}
			</div>

			<div className='form-group'>
				<label className='form-group__label'>{t('labelSkills')}</label>
				{values.skills.map((skill, index) => (
					<div key={index} className='dynamic-field-group'>
						<InputField
							label=''
							name={`skill-${index}`}
							value={skill}
							onChange={(e) => handleSkillChange(index, e)}
							placeholder={t('placeholderSkill')}
						/>
						<button
							type='button'
							className='btn btn--secondary btn--small'
							onClick={() => removeSkillField(index)}
							disabled={values.skills.length <= 1}
						>
							ー
						</button>
						{index === values.skills.length - 1 && (
							<button
								type='button'
								className='btn btn--primary btn--small'
								onClick={addSkillField}
							>
								＋
							</button>
						)}
					</div>
				))}
			</div>

			<CheckboxField
				label={t('labelSubscribe')}
				name='subscribe'
				checked={values.subscribe}
				error={errors.subscribe}
				touched={touched.subscribe}
				onChange={handleChange}
				onBlur={() => handleBlur('subscribe')}
			/>

			<div className='contact-form__actions'>
				<button type='submit' disabled={!isValid || isSubmitting} className='btn btn--primary'>
					{isSubmitting ? t('submitButtonSubmitting') : t('submitButton')}
				</button>
				<button type='button' onClick={resetForm} disabled={isSubmitting} className='btn btn--secondary'>
					{t('resetButton')}
				</button>
			</div>
		</form>
	)
}