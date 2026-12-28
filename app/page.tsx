export default function Home() {
  return (
    <main style={{
      minHeight: '100vh',
      background: '#0a0a0a',
      color: '#f5f5f0',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      textAlign: 'center',
      padding: '2rem'
    }}>
      <h1 style={{
        fontSize: '4.5rem',
        fontWeight: 400,
        letterSpacing: '0.05em',
        marginBottom: '1rem',
        textShadow: '0 0 40px rgba(255, 255, 240, 0.3)'
      }}>
        Dream Realm
      </h1>

      <p style={{
        fontSize: '1.25rem',
        fontStyle: 'italic',
        color: '#d4d4c8',
        marginBottom: '2.5rem',
        maxWidth: '500px'
      }}>
        An AI-Powered Biblical Dream Interpretation Platform.
      </p>

      <a
        href="/interpret"
        style={{
          display: 'inline-block',
          border: '1px solid #c9b896',
          color: '#c9b896',
          padding: '0.9rem 2rem',
          fontSize: '0.85rem',
          letterSpacing: '0.15em',
          textDecoration: 'none',
          textTransform: 'uppercase',
          transition: 'all 0.3s ease'
        }}
      >
        Enter Your Dream Realm
      </a>
    </main>
  );
}
