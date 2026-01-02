import React from 'react';
import { Link } from 'react-router-dom';

const SocialLink = ({ href, children }) => (
    <a href={href} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white transition">
        {children}
    </a>
);

const FooterLink = ({ to, children }) => (
    <li>
        <Link to={to} className="text-gray-400 hover:text-white text-sm transition">{children}</Link>
    </li>
);

const Footer = () => {
    return (
        <footer className="bg-gray-800 text-gray-300 py-12 px-4 mt-auto">
            <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
                {/* Column 1: App Info & Developer */}
                <div>
                    <h3 className="font-bold text-xl text-white logo-gradient-text">FitTrack</h3>
                    <p className="text-sm text-gray-400 mt-2">Your personal AI fitness and nutrition coach.</p>
                    <p className="text-sm text-gray-400 mt-4">Developed by Sanjeev Vijesh</p>
                </div>

                {/* Column 2: Quick Links */}
                <div>
                    <h4 className="font-semibold text-white mb-4">Quick Links</h4>
                    <ul className="space-y-2">
                        <FooterLink to="/dashboard">Dashboard</FooterLink>
                        <FooterLink to="/analytics">Analytics</FooterLink>
                        <FooterLink to="/history">History</FooterLink>
                        <FooterLink to="/profile">Profile</FooterLink>
                        <FooterLink to="/about">About</FooterLink>
                    </ul>
                </div>

                {/* Column 3: Contact Info */}
                <div>
                    <h4 className="font-semibold text-white mb-4">Contact</h4>
                    <ul className="space-y-2 text-sm text-gray-400">
                        <li>sanjeevijesh@gmail.com</li>
                        <li>Thoothukudi, Tamil Nadu, India</li>
                    </ul>
                </div>

                {/* Column 4: Social Media */}
                <div>
                    <h4 className="font-semibold text-white mb-4">Follow Me</h4>
                    <div className="flex items-center space-x-4">
                        <SocialLink href="https://github.com/sanjeevijesh">
                            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path fillRule="evenodd" d="M12 2C6.477 2 2 6.477 2 12c0 4.418 2.865 8.168 6.839 9.49.5.092.682-.217.682-.482 0-.237-.009-.868-.014-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.031-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.203 2.398.1 2.651.64.7 1.03 1.595 1.03 2.688 0 3.848-2.338 4.695-4.566 4.942.359.308.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.001 10.001 0 0022 12c0-5.523-4.477-10-10-10z" clipRule="evenodd" /></svg>
                        </SocialLink>
                        <SocialLink href="https://www.linkedin.com/in/sanjeev-vijesh-0566a428a">
                            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" /></svg>
                        </SocialLink>
                        {/* --- TWITTER ICON REPLACED WITH INSTAGRAM --- */}
                        <SocialLink href="https://www.instagram.com/__.__sanjeevijesh__.__">
                            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.85s-.012 3.584-.07 4.85c-.148 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07s-3.584-.012-4.85-.07c-3.252-.148-4.771-1.691-4.919-4.919-.058-1.265-.07-1.645-.07-4.85s.012-3.584.07-4.85c.148-3.225 1.664-4.771 4.919-4.919C8.417 2.175 8.796 2.163 12 2.163zm0 1.441c-3.171 0-3.522.012-4.76.069-2.827.128-4.223 1.523-4.351 4.351-.057 1.237-.069 1.588-.069 4.76s.012 3.522.069 4.76c.128 2.828 1.523 4.223 4.351 4.351 1.238.057 1.589.069 4.76.069s3.522-.012 4.76-.069c2.828-.128 4.223-1.523 4.351-4.351.057-1.238.069-1.589.069-4.76s-.012-3.522-.069-4.76c-.128-2.828-1.523-4.223-4.351-4.351-1.238-.057-1.589-.069-4.76-.069zm0 4.122c-2.766 0-5.004 2.238-5.004 5.004s2.238 5.004 5.004 5.004 5.004-2.238 5.004-5.004-2.238-5.004-5.004-5.004zm0 8.563c-1.962 0-3.559-1.597-3.559-3.559s1.597-3.559 3.559-3.559 3.559 1.597 3.559 3.559-1.597 3.559-3.559 3.559zm5.228-8.156c-.61 0-1.104.494-1.104 1.104s.494 1.104 1.104 1.104 1.104-.494 1.104-1.104-.494-1.104-1.104-1.104z"/></svg>
                        </SocialLink>
                    </div>
                </div>
            </div>
            <div className="mt-8 border-t border-gray-700 pt-6 text-center text-sm text-gray-400">
                <p>&copy; {new Date().getFullYear()} FitTrack. All Rights Reserved.</p>
            </div>
        </footer>
    );
};

export default Footer;