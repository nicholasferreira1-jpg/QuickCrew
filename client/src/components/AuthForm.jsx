import { useState } from 'react';
import { signUp, signIn } from '../services/api';

const emptyForm = {
    name: '',
    email: '',
    password: '',
    phone: '',
    role: 'worker',
    businessName: '',
    businessType: '',
    location: '',
    description: '',
    experience: '',
    skills: '',
    availability: '',
};

function AuthForm({ onSignedIn }) {
    const [mode, setMode] = useState('signin');
    const [formData, setFormData] = useState(emptyForm);
    const [errors, setErrors] = useState([]);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const isSignUp = mode === 'signup';
    const isOwner = formData.role === 'owner';

    function handleChange(event) {
        const { name, value } = event.target;
        setFormData({ ...formData, [name]: value });
    }

    function switchMode() {
        setMode(isSignUp ? 'signin' : 'signup');
        setErrors([]);
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setErrors([]);
        setIsSubmitting(true);

        try {
            const result = isSignUp
                ? await signUp(formData)
                : await signIn(formData.email, formData.password);
            onSignedIn(result);
        } catch (error) {
            setErrors(error.details);
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <form className="auth-form" onSubmit={handleSubmit}>
            <h2>{isSignUp ? 'Create an account' : 'Sign in'}</h2>

            {isSignUp && (
                <>
                    <div className="role-choice">
                        <label>
                            <input type="radio" name="role" value="worker" checked={!isOwner} onChange={handleChange} />
                            I'm looking for work
                        </label>
                        <label>
                            <input type="radio" name="role" value="owner" checked={isOwner} onChange={handleChange} />
                            I own a business
                        </label>
                    </div>

                    <input name="name" placeholder="Full name" value={formData.name} onChange={handleChange} />
                    <input name="phone" type="tel" placeholder="Phone number" value={formData.phone} onChange={handleChange} />
                </>
            )}

            <input name="email" type="email" placeholder="Email" value={formData.email} onChange={handleChange} />
            <input name="password" type="password" placeholder="Password (at least 8 characters)" value={formData.password} onChange={handleChange} />

            {isSignUp && isOwner && (
                <>
                    <input name="businessName" placeholder="Business name" value={formData.businessName} onChange={handleChange} />
                    <input name="businessType" placeholder="Type of business (e.g. Moving)" value={formData.businessType} onChange={handleChange} />
                    <input name="location" placeholder="Location" value={formData.location} onChange={handleChange} />
                    <textarea name="description" placeholder="About your business (optional)" value={formData.description} onChange={handleChange} />
                </>
            )}

            {isSignUp && !isOwner && (
                <>
                    <textarea name="experience" placeholder="Your experience (e.g. 2 years helping with moves)" value={formData.experience} onChange={handleChange} />
                    <input name="skills" placeholder="Skills (e.g. heavy lifting, driving)" value={formData.skills} onChange={handleChange} />
                    <input name="availability" placeholder="Availability (e.g. weekends)" value={formData.availability} onChange={handleChange} />
                </>
            )}

            <button type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Please wait...' : isSignUp ? 'Create account' : 'Sign in'}
            </button>

            {errors.length > 0 && (
                <ul className="error-list">
                    {errors.map(message => <li key={message}>{message}</li>)}
                </ul>
            )}

            <p className="auth-switch">
                {isSignUp ? 'Already have an account?' : 'New to QuickCrew?'}{' '}
                <button type="button" className="link-btn" onClick={switchMode}>
                    {isSignUp ? 'Sign in' : 'Create an account'}
                </button>
            </p>
        </form>
    );
}

export default AuthForm;