import React from 'react';

const Avatar = ({ name, avatarUrl, size = 'medium' }) => {
    let dimensions = '';
    let fontSize = '';

    switch (size) {
        case 'small':
            dimensions = 'h-8 w-8';
            fontSize = 'text-sm';
            break;
        case 'large':
            dimensions = 'h-20 w-20';
            fontSize = 'text-2xl';
            break;
        case 'xl': // Extra large for profile page
            dimensions = 'h-24 w-24';
            fontSize = 'text-3xl';
            break;
        default: // medium
            dimensions = 'h-10 w-10';
            fontSize = 'text-md';
            break;
    }

    const getInitials = (fullName) => {
        if (!fullName) return '?';
        const names = fullName.split(' ');
        if (names.length === 1) {
            return names[0].charAt(0).toUpperCase();
        }
        return (names[0].charAt(0) + names[names.length - 1].charAt(0)).toUpperCase();
    };

    return (
        <div className={`relative flex items-center justify-center rounded-full bg-gradient-to-br from-purple-400 to-pink-500 text-white font-bold flex-shrink-0 ${dimensions}`}>
            {avatarUrl ? (
                // --- Display actual image if avatarUrl is provided ---
                <img 
                    src={`http://localhost:5000${avatarUrl}`} // Ensure full URL for local development
                    alt={name ? `${name}'s avatar` : 'User avatar'}
                    className="h-full w-full rounded-full object-cover"
                />
            ) : (
                // Fallback to initials
                <span className={`${fontSize}`}>{getInitials(name)}</span>
            )}
            {/* You can add an online status indicator here if needed */}
            {/* <span className="absolute bottom-0 right-0 block h-3 w-3 rounded-full ring-2 ring-white bg-green-400"></span> */}
        </div>
    );
};

export default Avatar;