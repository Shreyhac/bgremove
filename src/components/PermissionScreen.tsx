import React from 'react';
import { useNavigate } from 'react-router-dom';

const PermissionScreen: React.FC = () => {
    const navigate = useNavigate();

    const handleAllowCamera = () => {
        // In a real flow, we might request permission here, 
        // but typically we do it when we mount the Camera component.
        navigate('/camera');
    };

    return (
        <div className="container flex-center flex-col triangle-pattern" style={{ minHeight: '100dvh' }}>
            <div className="card w-full max-w-sm text-center p-8 m-4 flex-col flex-center" style={{ gap: '2rem' }}>
                {/* Logo */}
                <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--color-primary)' }}>
                    MobiKwik
                </div>

                {/* Content */}
                <div>
                    <h1 style={{ fontSize: '1.75rem', marginBottom: '1rem', color: 'var(--color-navy)' }}>
                        Verify Your Identity
                    </h1>
                    <p style={{ color: 'var(--color-text)', fontSize: '1rem' }}>
                        We'll use your camera to take a selfie. <br />
                        No images are stored on our servers.
                    </p>
                </div>

                {/* CTA */}
                <button
                    onClick={handleAllowCamera}
                    style={{
                        backgroundColor: 'var(--color-primary)',
                        color: 'white',
                        borderRadius: 'var(--radius-pill)',
                        padding: '1rem 2rem',
                        width: '100%',
                        fontSize: '1.125rem',
                        fontWeight: 600,
                        boxShadow: '0 4px 14px rgba(0, 68, 204, 0.4)'
                    }}
                >
                    Allow Camera
                </button>
            </div>
        </div>
    );
};

export default PermissionScreen;
