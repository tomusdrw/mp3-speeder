# MP3 Speeder

Przeglądarkowa aplikacja na GitHub Pages do zmiany tempa audio i pobierania MP3 z kompensacją tonu. Interfejs domyślnie uruchamia się po polsku, z przełącznikiem PL/EN.

## Uruchom lokalnie

Podaj katalog przez dowolny statyczny serwer:

```sh
python3 -m http.server 4173
```

Następnie otwórz `http://localhost:4173`.

## Publikacja na GitHub Pages

Opublikuj główny katalog repozytorium w ustawieniach GitHub Pages. Krok budowania nie jest wymagany.

Aplikacja zawiera małe pliki wrappera `@ffmpeg/ffmpeg` i przy pierwszym eksporcie pobiera przypięty runtime WebAssembly `@ffmpeg/core` z unpkg. Pliki źródłowe i konwersja pozostają w karcie przeglądarki.
