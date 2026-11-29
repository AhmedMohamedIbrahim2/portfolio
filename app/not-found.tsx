import {Link} from '@/i18n/navigation';

export default function NotFound() {
  return (
    <html>
      <body>
        <main style={{padding: '4rem', fontFamily: 'sans-serif'}}>
          <h1>404 - Page not found</h1>
          <Link href="/">Back home</Link>
        </main>
      </body>
    </html>
  );
}
