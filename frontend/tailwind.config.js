module.exports = {
    content: [
        './src/**/*.{js,jsx,ts,tsx}',
        './public/index.html'
    ],
    theme: {
        extend: {
            colors: {
                travel: {
                    sky: '#7dd3fc', // sky blue
                    sun: '#ffdf5d', // sun yellow
                    coral: '#ff7a66',
                    turquoise: '#06b6d4',
                    sunset: '#ff7a59'
                },
                primary: {
                    DEFAULT: '#6D28D9',
                    dark: '#5B21B6'
                }
            },
            fontFamily: {
                title: ['Montserrat', 'Playfair Display', 'ui-sans-serif', 'system-ui'],
                body: ['Lato', 'Roboto', 'ui-sans-serif', 'system-ui']
            },
            keyframes: {
                float: {
                    '0%': { transform: 'translateY(0px)' },
                    '50%': { transform: 'translateY(-6px)' },
                    '100%': { transform: 'translateY(0px)' }
                }
            },
            animation: {
                float: 'float 4s ease-in-out infinite'
            }
        }
    },
    plugins: []
}
