import { ImageEditor } from '@image-ultra/react';
import { ruRU } from '@image-ultra/react/locales/ru-RU';

// A Server Component passing a built-in language straight to the editor. The build pre-renders this
// page, so it fails if a language holds a function (only plain data crosses to a Client Component).
// Russian has plural forms (`selectedCount`), the case that used to be a function.
export default function RussianPage() {
  return (
    <main style={{ height: '100dvh' }}>
      <ImageEditor labels={ruRU} />
    </main>
  );
}
