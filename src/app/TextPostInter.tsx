import { FC } from "react";
import Photo from "./PhotoInterface";

interface TextPostInterProps {
    textPosts: Photo[];
}

const TextPostInter: FC<TextPostInterProps> = (props) => {
    return (
        <div style={styles.container}>
            <ul style={styles.list}>
                {props.textPosts.map((item, index) => {
                    let resultText: string = '';
                    if (item.text) {
                        if (item.text.length > 10) {
                            resultText = `${item.text.slice(0, 10)}...`;
                        } else {
                            resultText = item.text;
                        }
                    }
                    return (
                        <li
                            key={index}
                            style={styles.card}
                            onClick={() => (window.location.href = `textPost/${item.id}`)}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.transform = 'translateY(-4px)';
                                e.currentTarget.style.boxShadow = '0 12px 28px rgba(0, 0, 0, 0.15)';
                                e.currentTarget.style.borderColor = '#6366f1';
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.transform = 'translateY(0)';
                                e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.08)';
                                e.currentTarget.style.borderColor = '#e5e7eb';
                            }}
                        >
                            <div style={styles.cardContent}>
                                <h3 style={styles.header}>{item.header}</h3>
                                <p style={styles.text}>{resultText}</p>
                            </div>
                            <div style={styles.arrow}>→</div>
                        </li>
                    );
                })}
            </ul>
        </div>
    );
};

const styles: { [key: string]: React.CSSProperties } = {
    container: {
        maxWidth: '720px',
        margin: '0 auto',
        padding: '24px 16px',
    },
    list: {
        listStyle: 'none',
        padding: 0,
        margin: 0,
        display: 'flex',
        flexDirection: 'column',
        gap: '20px',
    },
    card: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '20px 24px',
        background: 'linear-gradient(135deg, #ffffff 0%, #f9fafb 100%)',
        border: '1px solid #e5e7eb',
        borderRadius: '14px',
        cursor: 'pointer',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)',
        transition: 'transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease',
    },
    cardContent: {
        flex: 1,
        minWidth: 0,
    },
    header: {
        margin: '0 0 8px 0',
        fontSize: '20px',
        fontWeight: 600,
        color: '#1f2937',
        lineHeight: 1.3,
    },
    text: {
        margin: 0,
        fontSize: '15px',
        color: '#6b7280',
        lineHeight: 1.6,
    },
    arrow: {
        marginLeft: '16px',
        fontSize: '20px',
        color: '#9ca3af',
        transition: 'color 0.25s ease, transform 0.25s ease',
    },
};

export default TextPostInter;